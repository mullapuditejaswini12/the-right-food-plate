/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Appointment, AppointmentStatus, Patient } from '../db';
import { DatabaseService } from './DatabaseService';
import { config } from '../config';
import { PatientService } from './PatientService';
import { AppointmentsRepository } from '../repositories/AppointmentsRepository';
import { generateSlotsForDate, timeToMins, minsToTime, SchedulingContext } from '../scheduling';
import { SettingsService } from './SettingsService';
import { supabase } from '../supabase/client';

export class BookingService {

  static async buildSchedulingContext(): Promise<SchedulingContext> {
    const settings = await SettingsService.getSettings();
    const overrides = await DatabaseService.scheduleOverrides.listAll();
    const appointments = await DatabaseService.appointments.listAll();

    return {
      settings,
      overrides,
      appointments
    };
  }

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
    const appt = await DatabaseService.appointments.findById(id);
    return appt || undefined;
  }

  static async autoCleanupLocks(): Promise<void> {
    const now = new Date().toISOString();
    const appointments = await DatabaseService.appointments.listAll();

    for (const appt of appointments) {
      if (appt.status === 'Pending Payment' && appt.lockedUntil && appt.lockedUntil < now) {
        await DatabaseService.appointments.updateStatus(appt.id, 'Expired');
        if (appt.patientId) {
          await PatientService.addTimelineEvent(appt.patientId, "Payment lock expired", "System", appt.id);
        }
      }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static async getAppointmentsWithPatients(): Promise<any[]> {
    const appointments = await DatabaseService.appointments.listAll();

    // Resolve patients from Supabase (fully migrated) instead of db.json
    const allPatients = await PatientService.getAllPatients();
    const patientMap = new Map(allPatients.map(p => [p.id, p]));

    return appointments.map(app => {
      const p = patientMap.get(app.patientId);
      return { ...app, patient: p };
    }).sort((a, b) => new Date(`${b.date}T${b.startTime}`).getTime() - new Date(`${a.date}T${a.startTime}`).getTime());
  }

  static async initiateBookingLock(
    dateStr: string,
    startTime: string,
    endTime: string,
    patientData: Omit<Patient, 'id' | 'createdAt'>,
    packageId?: string,
    forceNewPatient?: boolean,
    forceExistingPatientId?: string,
    analyticsData?: { leadSource?: any, utmSource?: string, utmMedium?: string, utmCampaign?: string, utmContent?: string }
  ) {
    await this.autoCleanupLocks();
    const context = await this.buildSchedulingContext();

    // Concurrency / Overflow Engine
    const slots = generateSlotsForDate(dateStr, context);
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

    const duration = context.settings.consultationDuration;
    const blockStartMins = timeToMins(startTime);
    const capacity = Math.floor(60 / duration);

    const existingAppointments = context.appointments.filter(a => a.date === dateStr && a.status !== 'Cancelled' && a.status !== 'Expired');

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
    const fullPatientData = {
      ...patientData,
      leadSource: analyticsData?.leadSource
    };
    const patientId = await PatientService.upsertPatient(fullPatientData as any, forceNewPatient, forceExistingPatientId);
    // Cross-verify patient exists via the fully migrated service (not db.json)
    const patientRecord = await PatientService.getPatientById(patientId);
    if (!patientRecord) {
      throw new Error(`Critical Error: Patient record ${patientId} could not be resolved from Supabase.`);
    }

    // Phase 4: Identity Linking
    const { AuthService } = await import('@/lib/services/AuthService');
    const { UsersRepository } = await import('@/lib/repositories/UsersRepository');
    const session = await AuthService.getSession();

    if (session && session.userId && !session.patientId) {
      // The user is authenticated but not yet linked to this clinical patient. Link them now.
      const usersRepo = new UsersRepository();
      await usersRepo.update(session.userId, { patient_id: patientId });
      // Update session with new patientId so subsequent checks pass
      await AuthService.setSession(session.userId, session.email, session.role, patientId);
    }

    // Server-side Package Price Resolution
    let trustedPackageName: string | undefined = undefined;
    let trustedPackagePrice: number | undefined = undefined;
    let trustedConsultationType: string | undefined = undefined;

    if (packageId) {
      const { config } = await import('@/lib/config');
      const foundPackage = config.business.packages.find(p => p.id === packageId);
      if (!foundPackage) {
        throw new Error("Invalid package selected.");
      }
      trustedPackageName = foundPackage.name;
      trustedPackagePrice = foundPackage.price;
      trustedConsultationType = config.business.consultationMode;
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
      packageName: trustedPackageName,
      packagePrice: trustedPackagePrice,
      consultationType: trustedConsultationType,
      paymentStatus: 'Pending',
      invoiceStatus: 'Pending',
      leadSource: analyticsData?.leadSource,
      utmSource: analyticsData?.utmSource,
      utmMedium: analyticsData?.utmMedium,
      utmCampaign: analyticsData?.utmCampaign,
      utmContent: analyticsData?.utmContent,
    };

    // Persist to Supabase
    await DatabaseService.appointments.create(newAppointment);

    // Persist "Slot locked" timeline event to Supabase with appointment reference
    try {
      await PatientService.addTimelineEvent(patientId, 'Slot locked for payment', 'System', newAppointment.id);
    } catch (e) {
      console.error('[BookingService] Failed to persist slot lock timeline event:', e);
    }

    return { success: true, appointment: newAppointment, reservationToken, bookingReference };
  }

  static async updateStatus(id: string, status: AppointmentStatus, adminName: string = "Admin"): Promise<boolean> {
    const appt = await DatabaseService.appointments.findById(id);
    if (!appt) return false;

    // Consultation Lock enforcement: Cannot mark future appointments as Completed
    if (status === 'Completed' || status === 'Consultation Completed') {
      if (!this.isConsultationEditable(appt.date)) {
        throw new Error("Cannot mark a future consultation as Completed.");
      }
    }

    const completedAt = (status === 'Completed' || status === 'Consultation Completed') ? new Date().toISOString() : appt.completedAt;

    let newPaymentStatus = appt.paymentStatus;
    if ((status === 'Cancelled' || status === 'No Show') && appt.paymentStatus === 'Paid') {
      newPaymentStatus = 'Refunded';
    }

    await DatabaseService.appointments.update(id, {
      status,
      completedAt,
      paymentStatus: newPaymentStatus
    });

    if (appt.patientId) {
      let timelineText = `Status marked as ${status}`;
      if (status === 'No Show') timelineText = 'Appointment marked as No Show';
      await PatientService.addTimelineEvent(appt.patientId, timelineText, adminName, id);
    }

    return true;
  }

  static async deleteAppointment(id: string): Promise<boolean> {
    const apptToDelete = await DatabaseService.appointments.findById(id);
    if (!apptToDelete) return false;

    await DatabaseService.appointments.delete(id);

    if (apptToDelete.patientId) {
      await PatientService.addTimelineEvent(
        apptToDelete.patientId,
        `Appointment ${id.substring(0,8)} was permanently deleted.`,
        "System"
      );
    }

    return true;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  static async validateAndReserveSlot(dateStr: string, startTime: string, endTime: string): Promise<boolean> {
    // Logic placeholder for validation
    return true;
  }

  static async addInternalNote(id: string, notes: string, adminName: string = "Admin"): Promise<boolean> {
    // Sanitize
    const sanitizedNotes = notes.trim();
    const appt = await DatabaseService.appointments.findById(id);
    if (!appt) return false;

    await DatabaseService.appointments.update(id, { internalNotes: sanitizedNotes });

    if (appt.patientId) {
      await PatientService.addTimelineEvent(appt.patientId, "Internal notes updated", adminName, id);
    }

    return true;
  }

  static async rescheduleAppointment(
    appointmentId: string,
    newDate: string,
    newBlockStartTime: string,
    newBlockEndTime: string,
    adminName: string = "Admin"
  ) {
    const appt = await DatabaseService.appointments.findById(appointmentId);
    if (!appt) throw new Error("Appointment not found");

    const context = await this.buildSchedulingContext();
    const slots = generateSlotsForDate(newDate, context);
    const targetBlock = slots.find(s => s.startTime === newBlockStartTime && s.endTime === newBlockEndTime);

    if (!targetBlock || targetBlock.status === 'FULL' || targetBlock.status === 'UNAVAILABLE') {
      return { success: false, error: "Target slot is full or unavailable." };
    }

    const duration = context.settings.consultationDuration;
    const blockStartMins = timeToMins(newBlockStartTime);
    const capacity = Math.floor(60 / duration);

    const existingAppointments = context.appointments.filter(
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

    await DatabaseService.appointments.update(appointmentId, {
      date: newDate,
      startTime: assignedStartTime,
      endTime: assignedEndTime,
      status: 'Rescheduled'
    });

    if (appt.patientId) {
      await PatientService.addTimelineEvent(
        appt.patientId,
        "Appointment Rescheduled",
        adminName,
        appointmentId
      );
    }

    return { success: true };
  }

  static async fulfillVerifiedPayment(appointmentId: string, paymentData: { gatewayTransactionId: string, gatewayOrderId: string, amount: number, currency: string }) {
    const appt = await DatabaseService.appointments.findById(appointmentId);
    if (!appt) return { success: false, error: "Appointment not found." };

    // Quick in-memory check (optimization)
    if (appt.paymentStatus === 'Paid') {
      return { success: true, message: "Payment already fulfilled" };
    }

    const transactionId = paymentData.gatewayTransactionId;
    const receiptNumber = `RCT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    // ATOMIC CLAIM
    const { data: claimData, error: claimError } = await supabase
      .from('appointments')
      .update({
        payment_status: 'Paid',
        status: 'Booked',
        transaction_id: transactionId,
        booking_reference: paymentData.gatewayOrderId,
        receipt_number: receiptNumber
      })
      .eq('id', appointmentId)
      .neq('payment_status', 'Paid')
      .select();

    if (claimError || !claimData || claimData.length === 0) {
      // If 0 rows returned, another concurrent process already claimed this payment
      return { success: true, message: "Payment already fulfilled by concurrent process" };
    }

    // Now it is safe to execute side effects
    let invoice = await DatabaseService.invoices.findByAppointment(appointmentId);
    if (!invoice) {
      invoice = await DatabaseService.invoices.create({
        id: crypto.randomUUID(),
        patientId: appt.patientId,
        appointmentId: appt.id,
        status: 'Paid',
        basePrice: appt.packagePrice || 0,
        clinicalComplexityCharge: 0,
        additionalServicesCharge: 0,
        consultationCredit: 0,
        finalTotal: appt.packagePrice || 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as any);
    } else {
      await DatabaseService.invoices.update(invoice.id, { status: 'Paid', updatedAt: new Date().toISOString() });
    }

    // Update the invoice number now that we have it
    await DatabaseService.appointments.update(appointmentId, {
      invoiceNumber: invoice.id
    });

    await DatabaseService.payments.create({
      id: transactionId,
      appointment_id: appt.id,
      patient_id: appt.patientId,
      gateway: 'cashfree',
      gateway_transaction_id: transactionId,
      gateway_order_id: paymentData.gatewayOrderId,
      currency: paymentData.currency,
      amount: paymentData.amount,
      payment_status: 'Paid',
      payment_method: 'Online',
      paid_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    } as any);

    await PatientService.addTimelineEvent(appt.patientId, 'Consultation Booked', 'System', appointmentId);
    await PatientService.addTimelineEvent(appt.patientId, `Payment verified. TXN: ${transactionId}, Receipt: ${receiptNumber}`, 'System', appointmentId);

    const { AuditService } = await import('./AuditService');
    await AuditService.log('Payment Completed', 'Payment', transactionId, 'System Webhook');

    // Phase 4: Sync to Clinic Google Calendar
    let calendarSyncSuccess = false;
    try {
      const { ClinicCalendarService } = await import('./ClinicCalendarService');
      const patient = await PatientService.getPatientById(appt.patientId);
      if (patient) {
        const syncRes = await ClinicCalendarService.syncAppointment(appt, patient);
        calendarSyncSuccess = syncRes.success;
      }
    } catch (err) {
      console.error('[BookingService] Failed to sync to Google Calendar:', err);
    }

    // Phase 4: Send patient confirmation email (only if calendar sync succeeded)
    if (calendarSyncSuccess && invoice) {
      try {
        const { GmailService } = await import('./GmailService');
        const patient = await PatientService.getPatientById(appt.patientId);
        if (patient) {
          const payments = await DatabaseService.payments.findByAppointmentId(appointmentId);
          const emailPayment = payments && payments.length > 0 ? payments[0] : null;
          await GmailService.sendBookingConfirmation(appt, patient, invoice, emailPayment);
        }
      } catch (emailErr) {
        console.error('[BookingService] Failed to send confirmation email:', emailErr);
      }
    }

    return { success: true };
  }

  static async updatePaymentStatus(id: string, paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'Refunded'): Promise<boolean> {
    const appointment = await DatabaseService.appointments.findById(id);
    if (!appointment) return false;

    await DatabaseService.appointments.updatePaymentStatus(id, paymentStatus);

    if (appointment.patientId) {
      await PatientService.addTimelineEvent(
        appointment.patientId,
        `Payment status for ${appointment.packageName || 'Package'} marked as ${paymentStatus}`,
        "System / Admin"
      );
    }

    const { AuditService } = await import('./AuditService');
    await AuditService.log(`Payment Status Updated to ${paymentStatus}`, 'Appointment', id, 'Admin');

    return true;
  }

  static async createManualPayment(patientId: string, packageName: string, packagePrice: number): Promise<boolean> {
    const newAppointment = {
      id: crypto.randomUUID(),
      patientId,
      date: new Date().toISOString().split('T')[0],
      startTime: "00:00",
      endTime: "00:00",
      status: "Completed" as AppointmentStatus,
      packageName,
      packagePrice,
      paymentStatus: "Paid",
      invoiceNumber: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };

    await DatabaseService.appointments.create(newAppointment as any);

    await PatientService.addTimelineEvent(
      patientId,
      `Manual payment of ₹${packagePrice} recorded for ${packageName}`,
      "System / Admin"
    );

    const { AuditService } = await import('./AuditService');
    await AuditService.log(`Manual Payment Added (${packageName})`, 'Appointment', newAppointment.id, 'Admin');

    return true;
  }

  static async getDashboardData() {
    let appointments = await this.getAppointmentsWithPatients();
    let patients = await PatientService.getAllPatients();
    const settings = await SettingsService.getSettings();
    const overrides = await DatabaseService.scheduleOverrides.listAll();

    let invoices = await DatabaseService.invoices.findAll();
    let recommendations = await DatabaseService.recommendations.findAll();

    if (!config.app.demoMode) {
      appointments = appointments.filter(a => !a.isDemo);
      patients = patients.filter(p => !p.isDemo);

      const demoPatientIds = new Set(patients.filter(p => p.isDemo).map(p => p.id));

      invoices = invoices.filter(i => !demoPatientIds.has(i.patientId));
      recommendations = recommendations.filter(r => !demoPatientIds.has(r.patientId));
    }

    return {
      appointments,
      patients,
      settings,
      overrides,
      invoices,
      recommendations
    };
  }
}
