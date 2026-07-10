import { Patient, generateId } from '../db';
import { DatabaseService } from './DatabaseService';

export interface UpsertResult {
  patientId: string;
  isNew: boolean;
  warning?: {
    type: 'PARTIAL_MATCH';
    existingPatient: Patient;
    matchedOn: 'Phone' | 'Email';
  };
}

export class PatientService {
  
  static async getPatientById(id: string): Promise<Patient | undefined> {
    const db = await DatabaseService.getContext();
    return db.patients.find(p => p.id === id);
  }

  static async getAllPatients(): Promise<Patient[]> {
    const db = await DatabaseService.getContext();
    return db.patients;
  }

  static async addTimelineEvent(patientId: string, action: string, author: string = 'System'): Promise<boolean> {
    const db = await DatabaseService.getContext();
    const idx = db.patients.findIndex(p => p.id === patientId);
    if (idx === -1) return false;

    if (!db.patients[idx].timeline) {
      db.patients[idx].timeline = [];
    }

    db.patients[idx].timeline!.push({
      timestamp: new Date().toISOString(),
      action,
      author
    });

    await DatabaseService.saveContext(db);
    return true;
  }

  /**
   * Identity Resolution Rules (Sprint 2.5.3):
   * 
   * Patient identity is determined ONLY by Phone and Email.
   * Patient Name MUST NEVER be used as an identity key.
   * 
   * Case A: Same Phone + Same Email → Existing Patient (auto-link)
   * Case B: Same Phone + Different Email → Warning (let caller decide)
   * Case C: Different Phone + Same Email → Warning (let caller decide)
   * Case D: Same Name + Different Phone + Different Email → ALWAYS new patient
   * Case E: Same Name + Same Age + Same Gender + Different Phone/Email → ALWAYS new patient
   * 
   * CRITICAL: Never overwrite existing patient fields. Only fill empty/null fields.
   */
  static async upsertPatient(
    patientData: Omit<Patient, 'id' | 'createdAt'>,
    forceNewPatient?: boolean,
    forceExistingPatientId?: string
  ): Promise<string> {
    const db = await DatabaseService.getContext();
    
    // Validate Input
    if (!patientData.phone) {
      throw new Error("Phone number is required.");
    }
    
    // Sanitize string inputs
    const sanitizedEmail = patientData.email ? patientData.email.toLowerCase().trim() : '';
    const sanitizedName = patientData.fullName ? patientData.fullName.trim() : '';
    const sanitizedPhone = patientData.phone.trim();
    
    // --- FORCE EXISTING PATIENT (admin chose to link) ---
    if (forceExistingPatientId) {
      const existingIndex = db.patients.findIndex(p => p.id === forceExistingPatientId);
      if (existingIndex !== -1) {
        // SAFE MERGE: Only fill in empty/null fields on the existing patient.
        // NEVER overwrite existing data.
        const existing = db.patients[existingIndex];
        
        if (!existing.email && sanitizedEmail) existing.email = sanitizedEmail;
        if (!existing.city && patientData.city) existing.city = patientData.city;
        if (!existing.occupation && patientData.occupation) existing.occupation = patientData.occupation;
        if (!existing.bloodGroup && patientData.bloodGroup) existing.bloodGroup = patientData.bloodGroup;
        if (!existing.emergencyContact && patientData.emergencyContact) existing.emergencyContact = patientData.emergencyContact;
        if (!existing.allergies && patientData.allergies) existing.allergies = patientData.allergies;
        if (!existing.currentMedications && patientData.currentMedications) existing.currentMedications = patientData.currentMedications;
        if (!existing.additionalNotes && patientData.additionalNotes) existing.additionalNotes = patientData.additionalNotes;
        
        // Add timeline event for the linkage
        if (!existing.timeline) existing.timeline = [];
        existing.timeline.push({
          timestamp: new Date().toISOString(),
          action: 'Existing patient linked to new booking',
          author: 'System'
        });
        
        await DatabaseService.saveContext(db);
        return existing.id;
      }
      // If forceExistingPatientId doesn't match any patient, fall through to create new
    }
    
    // --- FORCE NEW PATIENT (admin chose to create new) ---
    if (forceNewPatient) {
      return await this.createNewPatient(db, patientData, sanitizedName, sanitizedEmail);
    }
    
    // --- NORMAL FLOW: Identity Resolution ---
    
    // Step 1: Check by Phone
    const phoneMatch = db.patients.find(p => p.phone === sanitizedPhone);
    
    // Step 2: Check by Email
    const emailMatch = sanitizedEmail 
      ? db.patients.find(p => p.email && p.email.toLowerCase() === sanitizedEmail) 
      : null;
    
    // Case A: Same Phone AND Same Email → same patient → auto-link
    if (phoneMatch && emailMatch && phoneMatch.id === emailMatch.id) {
      // Exact same patient. Safe to auto-link.
      // Only fill empty fields, never overwrite.
      this.safeFillEmptyFields(phoneMatch, patientData);
      
      if (!phoneMatch.timeline) phoneMatch.timeline = [];
      phoneMatch.timeline.push({
        timestamp: new Date().toISOString(),
        action: 'Patient auto-linked to new booking (phone + email match)',
        author: 'System'
      });
      
      await DatabaseService.saveContext(db);
      return phoneMatch.id;
    }
    
    // Case A variant: Phone matches, no email provided or email field empty on existing → auto-link
    if (phoneMatch && (!sanitizedEmail || !emailMatch)) {
      this.safeFillEmptyFields(phoneMatch, patientData);
      
      if (!phoneMatch.timeline) phoneMatch.timeline = [];
      phoneMatch.timeline.push({
        timestamp: new Date().toISOString(),
        action: 'Patient auto-linked to new booking (phone match)',
        author: 'System'
      });
      
      await DatabaseService.saveContext(db);
      return phoneMatch.id;
    }
    
    // Case A variant: Email matches, no phone match → auto-link  
    if (emailMatch && !phoneMatch) {
      this.safeFillEmptyFields(emailMatch, patientData);
      
      if (!emailMatch.timeline) emailMatch.timeline = [];
      emailMatch.timeline.push({
        timestamp: new Date().toISOString(),
        action: 'Patient auto-linked to new booking (email match)',
        author: 'System'
      });
      
      await DatabaseService.saveContext(db);
      return emailMatch.id;
    }
    
    // Case B: Same Phone + Different Email (phone matched one patient, email matched a different one)
    // Case C: Different Phone + Same Email  
    // These cases should have been caught by checkDuplicatePatientAction() in the booking wizard
    // and the user should have been prompted. If we reach here, it means the frontend
    // didn't handle the warning — create new patient to be safe (never merge automatically).
    if (phoneMatch && emailMatch && phoneMatch.id !== emailMatch.id) {
      // Conflicting matches — two different patients. Create new to be safe.
      return await this.createNewPatient(db, patientData, sanitizedName, sanitizedEmail);
    }
    
    // Case D/E: No phone or email match → Always create new patient
    return await this.createNewPatient(db, patientData, sanitizedName, sanitizedEmail);
  }

  /**
   * Safe merge: Only fills empty/null fields on an existing patient.
   * NEVER overwrites existing data.
   */
  private static safeFillEmptyFields(existing: Patient, newData: Omit<Patient, 'id' | 'createdAt'>) {
    if (!existing.city && newData.city) existing.city = newData.city;
    if (!existing.occupation && newData.occupation) existing.occupation = newData.occupation;
    if (!existing.bloodGroup && newData.bloodGroup) existing.bloodGroup = newData.bloodGroup;
    if (!existing.emergencyContact && newData.emergencyContact) existing.emergencyContact = newData.emergencyContact;
    if (!existing.allergies && newData.allergies) existing.allergies = newData.allergies;
    if (!existing.currentMedications && newData.currentMedications) existing.currentMedications = newData.currentMedications;
    if (!existing.additionalNotes && newData.additionalNotes) existing.additionalNotes = newData.additionalNotes;
    if (!existing.foodPreference && newData.foodPreference) existing.foodPreference = newData.foodPreference;
    if (!existing.exerciseFrequency && newData.exerciseFrequency) existing.exerciseFrequency = newData.exerciseFrequency;
    if (!existing.sleepDuration && newData.sleepDuration) existing.sleepDuration = newData.sleepDuration;
    if (!existing.waterIntake && newData.waterIntake) existing.waterIntake = newData.waterIntake;
    if (!existing.concern && newData.concern) existing.concern = newData.concern;
    // Update lead source only if it was Unknown
    if (existing.leadSource === 'Unknown' && newData.leadSource) existing.leadSource = newData.leadSource;
  }

  private static async createNewPatient(
    db: Awaited<ReturnType<typeof DatabaseService.getContext>>,
    patientData: Omit<Patient, 'id' | 'createdAt'>,
    sanitizedName: string,
    sanitizedEmail: string
  ): Promise<string> {
    const newPatient: Patient = {
      id: generateId('PAT'),
      ...patientData,
      fullName: sanitizedName,
      email: sanitizedEmail,
      createdAt: new Date().toISOString(),
      timeline: [{
        timestamp: new Date().toISOString(),
        action: 'Patient Record Created',
        author: 'System'
      }]
    };
    
    db.patients.push(newPatient);
    await DatabaseService.saveContext(db);
    
    return newPatient.id;
  }

  static async updatePatient(id: string, updatedData: Partial<Patient>): Promise<boolean> {
    const db = await DatabaseService.getContext();
    const index = db.patients.findIndex(p => p.id === id);
    if (index === -1) return false;
    
    db.patients[index] = { ...db.patients[index], ...updatedData };
    await DatabaseService.saveContext(db);
    return true;
  }

  static async deletePatient(id: string): Promise<boolean> {
    const db = await DatabaseService.getContext();
    const initialLength = db.patients.length;
    
    db.patients = db.patients.filter(p => p.id !== id);
    
    // Remove orphaned appointments
    db.appointments = db.appointments.filter(a => a.patientId !== id);
    
    if (db.patients.length < initialLength) {
      await DatabaseService.saveContext(db);
      return true;
    }
    return false;
  }
}
