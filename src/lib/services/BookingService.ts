import { Appointment, AppointmentStatus, Patient } from '../db';
import { DatabaseService } from './DatabaseService';
import { config } from '../config';
import { PatientService } from './PatientService';
import { AppointmentsRepository } from '../repositories/AppointmentsRepository';
import { generateSlotsForDate, timeToMins, minsToTime } from '../scheduling';

export class BookingService {
  
  /**
   * Consultation Lock: Returns true only if the appointment date is today or in the past.
   * Future consultations should NOT allow editing of Measurements, Notes, Diet Plans, Lab Reports.
   */
  static isConsultationEditable(appointmentDate: string): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const apptDate = new Date(appointmentDate);
    apptDate.setHours(0, 0, 0, 0);
    return apptDate <= today;
  }
  
  static async getAppointment(id: string): Promise<Appointment | undefined> {
    await this.autoCleanupLocks();
    const db = await DatabaseService.getContext();
    return db.appointments.find(a => a.id === id);
  }

  static async autoCleanupLocks(): Promise<void> {
    const db = await DatabaseService.getContext();
    const now = new Date().toISOString();
    let changed = false;

    for (const appt of db.appointments) {
      if (appt.status === 'Pending Payment' && appt.lockedUntil && appt.lockedUntil < now) {
        appt.status = 'Expired';
        appt.timeline = appt.timeline || [];
        appt.timeline.push({
          timestamp: now,
          action: "Payment lock expired",
          author: "System"
        });
        changed = true;
      }
    }

    if (changed) {
      await DatabaseService.saveContext(db);
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static async getAppointmentsWithPatients(): Promise<any[]> {
    const db = await DatabaseService.getContext();
    
    // Resolve patients from Supabase (fully migrated) instead of db.json
    const allPatients = await PatientService.getAllPatients();
    const patientMap = new Map(allPatients.map(p => [p.id, p]));
    
    return db.appointments.map(app => {
      const p = patientMap.get(app.patientId);
      return { ...app, patient: p };
    }).sort((a, b) => new Date(`${b.date}T${b.startTime}`).getTime() - new Date(`${a.date}T${a.startTime}`).getTime());
  }

  static async initiateBookingLock(
    dateStr: string, 
    startTime: string, 
    endTime: string, 
    patientData: Omit<Patient, 'id' | 'createdAt'>, 
    packageData?: { packageName?: string, packagePrice?: number, [key: string]: string | number | string[] | undefined },
    forceNewPatient?: boolean,
    forceExistingPatientId?: string
  ) {
    await this.autoCleanupLocks();
    const db = await DatabaseService.getContext();
    
    // Concurrency / Overflow Engine
    const slots = generateSlotsForDate(dateStr, db);
    const targetBlock = slots.find(s => s.startTime === startTime && s.endTime === endTime);
    
    if (!targetBlock) throw new Error("Invalid time slot selected.");
    
    if (targetBlock.status === 'FULL' || targetBlock.status === 'UNAVAILABLE') {
      const nextAvailable = slots.find(s => s.status === 'AVAILABLE' && s.startTime > startTime);
      return { 
        success: false, 
        overflow: true,
        suggestion: nextAvailable ? `${nextAvailable.startTime} - ${nextAvailable.endTime}` : null,
        error: "This slot has reached maximum capacity." 
      };
    }

    const duration = db.settings.consultationDuration;
    const blockStartMins = timeToMins(startTime);
    const capacity = Math.floor(60 / duration);
    
    const existingAppointments = db.appointments.filter(a => a.date === dateStr && a.status !== 'Cancelled' && a.status !== 'Expired');
    
    let assignedStartMins = -1;
    for (let i = 0; i < capacity; i++) {
      const checkMins = blockStartMins + (i * duration);
      const checkStartStr = minsToTime(checkMins);
      const isTaken = existingAppointments.some(a => a.startTime === checkStartStr);
      
      if (!isTaken) {
        assignedStartMins = checkMins;
        break;
      }
    }

    if (assignedStartMins === -1) {
      return { success: false, error: "Internal capacity error. Please try another slot." };
    }

    const assignedStartTime = minsToTime(assignedStartMins);
    const assignedEndTime = minsToTime(assignedStartMins + duration);

    // Create/Update Patient
    const patientId = await PatientService.upsertPatient(patientData, forceNewPatient, forceExistingPatientId);
    
    // Reload DB context to include newly created/updated patient
    const freshDb = await DatabaseService.getContext();

    // Cross-verify patient exists via the fully migrated service (not db.json)
    const patientRecord = await PatientService.getPatientById(patientId);
    if (!patientRecord) {
      throw new Error(`Critical Error: Patient record ${patientId} could not be resolved from Supabase.`);
    }

    // Generate specific reference and token
    const reservationToken = `res_${crypto.randomUUID()}`;
    const bookingReference = `TRFP-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const lockMinutes = config.business.slotReservationMinutes || 15;
    const lockedUntilDate = new Date();
    lockedUntilDate.setMinutes(lockedUntilDate.getMinutes() + lockMinutes);

    const newAppointment: Appointment = {
      id: crypto.randomUUID(),
      patientId,
      date: dateStr,
      startTime: assignedStartTime,
      endTime: assignedEndTime,
      status: 'Pending Payment',
      lockedUntil: lockedUntilDate.toISOString(),
      reservationToken,
      bookingReference,
      createdAt: new Date().toISOString(),
      timeline: [
        {
          timestamp: new Date().toISOString(),
          action: "Slot locked for payment",
          author: "System"
        }
      ],
      ...(packageData || {}),
      paymentStatus: 'Pending',
      invoiceStatus: 'Pending'
    };

    // Dual-write: persist to Supabase via repository
    try {
      const apptRepo = new AppointmentsRepository();
      await apptRepo.create(newAppointment);
    } catch (e) {
      console.error('[BookingService] Failed to persist appointment to Supabase:', e);
      // Continue with db.json write for backward compatibility
    }

    // Persist "Slot locked" timeline event to Supabase with appointment reference
    try {
      await PatientService.addTimelineEvent(patientId, 'Slot locked for payment', 'System', newAppointment.id);
    } catch (e) {
      console.error('[BookingService] Failed to persist slot lock timeline event:', e);
    }

    // Legacy write: persist to db.json for scheduling engine and other legacy consumers
    freshDb.appointments.push(newAppointment);
    await DatabaseService.saveContext(freshDb);

    return { success: true, appointment: newAppointment, reservationToken, bookingReference };
  }

  static async updateStatus(id: string, status: AppointmentStatus, adminName: string = "Admin"): Promise<boolean> {
    const db = await DatabaseService.getContext();
    const index = db.appointments.findIndex(a => a.id === id);
    if (index === -1) return false;

    // Consultation Lock enforcement: Cannot mark future appointments as Completed
    if (status === 'Completed' || status === 'Consultation Completed') {
      if (!this.isConsultationEditable(db.appointments[index].date)) {
        return false; // Silently fail or could throw error
      }
    }

    db.appointments[index].status = status;
    if (status === 'Completed' || status === 'Consultation Completed') {
      db.appointments[index].completedAt = new Date().toISOString();
    }

    if (!db.appointments[index].timeline) db.appointments[index].timeline = [];
    db.appointments[index].timeline!.push({
      timestamp: new Date().toISOString(),
      action: `Status marked as ${status}`,
      author: adminName
    });

    await DatabaseService.saveContext(db);
    return true;
  }

  static async deleteAppointment(id: string): Promise<boolean> {
    const db = await DatabaseService.getContext();
    const initialLength = db.appointments.length;
    
    // Find the appointment to get its patientId before deleting
    const apptToDelete = db.appointments.find(a => a.id === id);
    
    db.appointments = db.appointments.filter(a => a.id !== id);
    if (db.appointments.length < initialLength) {
      // Log deletion to patient timeline
      if (apptToDelete && apptToDelete.patientId) {
        const patientIndex = db.patients.findIndex(p => p.id === apptToDelete.patientId);
        if (patientIndex !== -1) {
          if (!db.patients[patientIndex].timeline) db.patients[patientIndex].timeline = [];
          db.patients[patientIndex].timeline.push({
            timestamp: new Date().toISOString(),
            action: `Appointment ${id.substring(0,8)} was permanently deleted.`,
            author: "System"
          });
        }
      }
      
      await DatabaseService.saveContext(db);
      return true;
    }
    return false;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  static async validateAndReserveSlot(dateStr: string, startTime: string, endTime: string): Promise<boolean> {
    // Logic placeholder for validation
    return true;
  }

  static async addInternalNote(id: string, notes: string, adminName: string = "Admin"): Promise<boolean> {
    // Sanitize
    const sanitizedNotes = notes.trim();
    const db = await DatabaseService.getContext();
    const index = db.appointments.findIndex(a => a.id === id);
    if (index === -1) return false;

    db.appointments[index].internalNotes = sanitizedNotes;
    if (!db.appointments[index].timeline) db.appointments[index].timeline = [];
    db.appointments[index].timeline!.push({
      timestamp: new Date().toISOString(),
      action: "Internal notes updated",
      author: adminName
    });

    await DatabaseService.saveContext(db);
    return true;
  }

  static async rescheduleAppointment(
    appointmentId: string,
    newDate: string,
    newBlockStartTime: string,
    newBlockEndTime: string,
    adminName: string = "Admin"
  ) {
    const db = await DatabaseService.getContext();
    const index = db.appointments.findIndex(a => a.id === appointmentId);
    if (index === -1) throw new Error("Appointment not found");

    const slots = generateSlotsForDate(newDate, db);
    const targetBlock = slots.find(s => s.startTime === newBlockStartTime && s.endTime === newBlockEndTime);
    
    if (!targetBlock || targetBlock.status === 'FULL' || targetBlock.status === 'UNAVAILABLE') {
      return { success: false, error: "Target slot is full or unavailable." };
    }

    const duration = db.settings.consultationDuration;
    const blockStartMins = timeToMins(newBlockStartTime);
    const capacity = Math.floor(60 / duration);
    
    const existingAppointments = db.appointments.filter(
      a => a.date === newDate && a.status !== 'Cancelled' && a.id !== appointmentId
    );

    let assignedStartMins = -1;
    for (let i = 0; i < capacity; i++) {
      const checkMins = blockStartMins + (i * duration);
      const checkStartStr = minsToTime(checkMins);
      const isTaken = existingAppointments.some(a => a.startTime === checkStartStr);
      
      if (!isTaken) {
        assignedStartMins = checkMins;
        break;
      }
    }

    if (assignedStartMins === -1) {
      return { success: false, error: "Internal capacity error." };
    }

    const assignedStartTime = minsToTime(assignedStartMins);
    const assignedEndTime = minsToTime(assignedStartMins + duration);

    db.appointments[index].date = newDate;
    db.appointments[index].startTime = assignedStartTime;
    db.appointments[index].endTime = assignedEndTime;

    if (!db.appointments[index].timeline) db.appointments[index].timeline = [];
    db.appointments[index].timeline!.push({
      timestamp: new Date().toISOString(),
      action: `Rescheduled to ${newDate} at ${assignedStartTime}`,
      author: adminName
    });

    await DatabaseService.saveContext(db);
    return { success: true };
  }
}
