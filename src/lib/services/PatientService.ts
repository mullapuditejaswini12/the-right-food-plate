import { Patient, Measurement, LabReport, DietPlan, ConsultationNote, Recommendation, Invoice } from '../db';
import { PatientsRepository } from '../repositories/PatientsRepository';
import { TimelineRepository } from '../repositories/TimelineRepository';
import { MeasurementsRepository } from '../repositories/MeasurementsRepository';
import { LabReportsRepository } from '../repositories/LabReportsRepository';
import { DietPlansRepository } from '../repositories/DietPlansRepository';
import { ConsultationNotesRepository } from '../repositories/ConsultationNotesRepository';
import { AppointmentsRepository } from '../repositories/AppointmentsRepository';
import { RecommendationsRepository } from '../repositories/RecommendationsRepository';
import { InvoicesRepository } from '../repositories/InvoicesRepository';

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
  private static patientsRepo = new PatientsRepository();
  private static timelineRepo = new TimelineRepository();
  private static measurementsRepo = new MeasurementsRepository();
  private static labReportsRepo = new LabReportsRepository();
  private static dietPlansRepo = new DietPlansRepository();
  private static consultationNotesRepo = new ConsultationNotesRepository();
  private static appointmentsRepo = new AppointmentsRepository();
  private static recommendationsRepo = new RecommendationsRepository();
  private static invoicesRepo = new InvoicesRepository();

  
  // ==========================================
  // CORE PATIENT READS (STEP 2)
  // ==========================================

  static async getPatientById(id: string): Promise<Patient | undefined> {
    const patientRow = await this.patientsRepo.findById(id);
    if (!patientRow) return undefined;

    // Fetch relations concurrently to improve performance
    const [
      timeline,
      measurements,
      labReports,
      dietPlans,
      consultationNotes
    ] = await Promise.all([
      this.timelineRepo.findByPatientId(id),
      this.measurementsRepo.findByPatientId(id),
      this.labReportsRepo.listByPatient(id),
      this.dietPlansRepo.listByPatient(id),
      this.consultationNotesRepo.listByPatient(id)
    ]);

    // Assemble the legacy contract
    return {
      ...patientRow,
      timeline: timeline || [],
      measurements: measurements || [],
      labReports: labReports || [],
      dietPlans: dietPlans || [],
      consultationNotes: consultationNotes || []
    };
  }

  static async getAllPatients(): Promise<Patient[]> {
    return await this.patientsRepo.findAll();
  }

  // ==========================================
  // IDENTITY RESOLUTION / UPSERT (STEP 3 & 4)
  // ==========================================

  static async upsertPatient(
    patientData: Omit<Patient, 'id' | 'createdAt'>,
    forceNewPatient?: boolean,
    forceExistingPatientId?: string
  ): Promise<string> {
    // Validate Input
    if (!patientData.phone) {
      throw new Error("Phone number is required.");
    }
    
    // Sanitize string inputs
    const sanitizedEmail = patientData.email ? patientData.email.toLowerCase().trim() : '';
    const sanitizedName = patientData.fullName ? patientData.fullName.trim() : '';
    const sanitizedPhone = patientData.phone.trim();
    
    // --- FORCE EXISTING PATIENT ---
    if (forceExistingPatientId) {
      const existing = await this.getPatientById(forceExistingPatientId);
      if (existing) {
        // Safe merge: fill empty fields only on the DB record
        const updatePayload = this.buildSafeMergePayload(existing, patientData);
        if (Object.keys(updatePayload).length > 0) {
          await this.patientsRepo.update(existing.id, updatePayload);
        }
        await this.addTimelineEvent(existing.id, 'Existing patient linked to new booking');
        return existing.id;
      }
    }
    
    // --- FORCE NEW PATIENT ---
    if (forceNewPatient) {
      return await this.createNewPatient(patientData, sanitizedName, sanitizedEmail);
    }
    
    // --- NORMAL FLOW: Identity Resolution ---
    
    // We fetch all to do exact legacy matching rules in memory.
    const allPatients = await this.patientsRepo.findAll();
    
    const phoneMatch = allPatients.find(p => p.phone === sanitizedPhone);
    const emailMatch = sanitizedEmail 
      ? allPatients.find(p => p.email && p.email.toLowerCase() === sanitizedEmail) 
      : null;
    
    // Case A: Same Phone AND Same Email → auto-link
    if (phoneMatch && emailMatch && phoneMatch.id === emailMatch.id) {
      const updatePayload = this.buildSafeMergePayload(phoneMatch, patientData);
      if (Object.keys(updatePayload).length > 0) {
        await this.patientsRepo.update(phoneMatch.id, updatePayload);
      }
      await this.addTimelineEvent(phoneMatch.id, 'Patient auto-linked to new booking (phone + email match)');
      return phoneMatch.id;
    }
    
    // Case A variant: Phone matches, no email provided or email field empty → auto-link
    if (phoneMatch && (!sanitizedEmail || !emailMatch)) {
      const updatePayload = this.buildSafeMergePayload(phoneMatch, patientData);
      if (Object.keys(updatePayload).length > 0) {
        await this.patientsRepo.update(phoneMatch.id, updatePayload);
      }
      await this.addTimelineEvent(phoneMatch.id, 'Patient auto-linked to new booking (phone match)');
      return phoneMatch.id;
    }
    
    // Case A variant: Email matches, no phone match → auto-link  
    if (emailMatch && !phoneMatch) {
      const updatePayload = this.buildSafeMergePayload(emailMatch, patientData);
      if (Object.keys(updatePayload).length > 0) {
        await this.patientsRepo.update(emailMatch.id, updatePayload);
      }
      await this.addTimelineEvent(emailMatch.id, 'Patient auto-linked to new booking (email match)');
      return emailMatch.id;
    }
    
    // Case B/C: Conflicting matches
    if (phoneMatch && emailMatch && phoneMatch.id !== emailMatch.id) {
      return await this.createNewPatient(patientData, sanitizedName, sanitizedEmail);
    }
    
    // Case D/E: No match
    return await this.createNewPatient(patientData, sanitizedName, sanitizedEmail);
  }

  private static buildSafeMergePayload(existing: Patient, newData: Omit<Patient, 'id' | 'createdAt'>): Partial<Patient> {
    const payload: Partial<Patient> = {};
    if (!existing.email && newData.email) payload.email = newData.email;
    if (!existing.city && newData.city) payload.city = newData.city;
    if (!existing.occupation && newData.occupation) payload.occupation = newData.occupation;
    if (!existing.bloodGroup && newData.bloodGroup) payload.bloodGroup = newData.bloodGroup;
    if (!existing.emergencyContact && newData.emergencyContact) payload.emergencyContact = newData.emergencyContact;
    if (!existing.allergies && newData.allergies) payload.allergies = newData.allergies;
    if (!existing.currentMedications && newData.currentMedications) payload.currentMedications = newData.currentMedications;
    if (!existing.additionalNotes && newData.additionalNotes) payload.additionalNotes = newData.additionalNotes;
    if (!existing.foodPreference && newData.foodPreference) payload.foodPreference = newData.foodPreference;
    if (!existing.exerciseFrequency && newData.exerciseFrequency) payload.exerciseFrequency = newData.exerciseFrequency;
    if (!existing.sleepDuration && newData.sleepDuration) payload.sleepDuration = newData.sleepDuration;
    if (!existing.waterIntake && newData.waterIntake) payload.waterIntake = newData.waterIntake;
    if (!existing.concern && newData.concern) payload.concern = newData.concern;
    if (existing.leadSource === 'Unknown' && newData.leadSource) payload.leadSource = newData.leadSource;
    return payload;
  }

  private static async createNewPatient(
    patientData: Omit<Patient, 'id' | 'createdAt'>,
    sanitizedName: string,
    sanitizedEmail: string
  ): Promise<string> {
    const newPatient: Patient = {
      ...patientData,
      id: crypto.randomUUID(),
      fullName: sanitizedName,
      email: sanitizedEmail,
      createdAt: new Date().toISOString(),
    };
    
    // Multi-repository strategy: Create core record, then timeline event.
    await this.patientsRepo.create(newPatient);
    
    try {
      await this.addTimelineEvent(newPatient.id, 'Patient Record Created');
    } catch (e) {
      console.error('Failed to create initial timeline event, but patient was created:', e);
    }
    
    return newPatient.id;
  }

  // ==========================================
  // CORE PATIENT UPDATES & DELETION (STEP 5 & 8)
  // ==========================================

  static async updatePatient(id: string, updatedData: Partial<Patient>): Promise<boolean> {
    try {
      await this.patientsRepo.update(id, updatedData);
      return true;
    } catch (e) {
      console.error('Update Patient failed:', e);
      return false;
    }
  }

  static async deletePatient(id: string): Promise<boolean> {
    try {
      // Step 1: Remove orphaned appointments first
      const appointments = await this.appointmentsRepo.findByPatientId(id);
      for (const appt of appointments) {
        await this.appointmentsRepo.delete(appt.id);
      }
      // Step 2: Delete Patient record
      await this.patientsRepo.delete(id);
      return true;
    } catch (e) {
      console.error('Delete Patient failed:', e);
      return false;
    }
  }

  // ==========================================
  // DISCRETE PATIENT SERVICE OPERATIONS (STEP 6)
  // ==========================================

  static async addTimelineEvent(patientId: string, action: string, author: string = 'System', appointmentId?: string): Promise<boolean> {
    try {
      await this.timelineRepo.create(patientId, {
        timestamp: new Date().toISOString(),
        action,
        author,
        appointmentId
      });
      return true;
    } catch (e) {
      console.error('Add Timeline Event failed:', e);
      return false;
    }
  }

  static async addMeasurement(measurement: Measurement): Promise<boolean> {
    try {
      await this.measurementsRepo.create(measurement);
      return true;
    } catch {
      return false;
    }
  }
  
  static async updateMeasurement(id: string, measurement: Partial<Measurement>): Promise<boolean> {
    try {
      await this.measurementsRepo.update(id, measurement);
      return true;
    } catch {
      return false;
    }
  }
  
  static async deleteMeasurement(id: string): Promise<boolean> {
    try {
      await this.measurementsRepo.delete(id);
      return true;
    } catch {
      return false;
    }
  }

  static async addLabReport(patientId: string, report: LabReport): Promise<boolean> {
    try {
      await this.labReportsRepo.create(patientId, report);
      return true;
    } catch {
      return false;
    }
  }
  
  static async deleteLabReport(id: string): Promise<boolean> {
    try {
      await this.labReportsRepo.delete(id);
      return true;
    } catch {
      return false;
    }
  }

  static async addDietPlan(patientId: string, plan: DietPlan): Promise<boolean> {
    try {
      await this.dietPlansRepo.create(patientId, plan);
      return true;
    } catch {
      return false;
    }
  }
  
  static async updateDietPlanStatus(id: string, status: 'Active' | 'Archived'): Promise<boolean> {
    try {
      await this.dietPlansRepo.update(id, { status });
      return true;
    } catch {
      return false;
    }
  }
  
  static async deleteDietPlan(id: string): Promise<boolean> {
    try {
      await this.dietPlansRepo.delete(id);
      return true;
    } catch {
      return false;
    }
  }

  static async addConsultationNote(patientId: string, note: ConsultationNote): Promise<boolean> {
    try {
      await this.consultationNotesRepo.create(patientId, note);
      return true;
    } catch {
      return false;
    }
  }
  
  static async deleteConsultationNote(id: string): Promise<boolean> {
    try {
      await this.consultationNotesRepo.delete(id);
      return true;
    } catch {
      return false;
    }
  }

  // ==========================================
  // ADDITIONAL DOMAIN OPERATIONS
  // ==========================================
  static async getMeasurements(patientId: string): Promise<Measurement[]> {
    return await this.measurementsRepo.findByPatientId(patientId);
  }

  static async createRecommendation(patientId: string, packageId: string, appointmentId?: string): Promise<Recommendation> {
    const rec: Recommendation = {
      id: crypto.randomUUID(),
      patientId,
      packageId,
      appointmentId,
      status: 'Pending',
      recommendedAt: new Date().toISOString()
    };
    return await this.recommendationsRepo.create(rec);
  }

  static async updateRecommendationStatus(id: string, status: 'Pending' | 'Accepted' | 'Declined' | 'Expired' | 'Withdrawn'): Promise<boolean> {
    try {
      await this.recommendationsRepo.updateStatus(id, status);
      return true;
    } catch {
      return false;
    }
  }

  static async generateInvoice(
    patientId: string, 
    basePrice: number, 
    clinicalComplexityCharge: number, 
    additionalServicesCharge: number,
    consultationCredit: number,
    appointmentId?: string
  ): Promise<Invoice> {
    const finalTotal = Math.max(0, basePrice + clinicalComplexityCharge + additionalServicesCharge - consultationCredit);
    const invoice: Invoice = {
      id: crypto.randomUUID(),
      patientId,
      appointmentId,
      status: 'Generated',
      basePrice,
      clinicalComplexityCharge,
      additionalServicesCharge,
      consultationCredit,
      finalTotal,
      createdAt: new Date().toISOString()
    };
    return await this.invoicesRepo.create(invoice);
  }

  static async updateInvoiceStatus(id: string, status: 'Draft' | 'Generated' | 'Sent' | 'Viewed' | 'Paid' | 'Cancelled' | 'Refunded' | 'Expired'): Promise<boolean> {
    try {
      await this.invoicesRepo.update(id, { status, updatedAt: new Date().toISOString() });
      return true;
    } catch {
      return false;
    }
  }
}
