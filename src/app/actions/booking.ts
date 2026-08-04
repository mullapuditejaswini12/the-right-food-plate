"use server";

import { revalidatePath } from "next/cache";
import { AppointmentStatus, Patient, ScheduleOverride, Settings, readDb, writeDb, Appointment, Invoice } from "@/lib/db";
import { generateSlotsForDate as fetchEngineAvailability, getMonthStatus as getEngineMonthStatus, GeneratedSlot } from "@/lib/scheduling";
import { BookingService } from "@/lib/services/BookingService";
import { PatientService } from "@/lib/services/PatientService";
import { AppointmentsRepository } from "@/lib/repositories/AppointmentsRepository";
import { InvoicesRepository } from "@/lib/repositories/InvoicesRepository";
import { PaymentsRepository } from "@/lib/repositories/PaymentsRepository";
import { AvailabilityService } from "@/lib/services/AvailabilityService";
import { SettingsService } from "@/lib/services/SettingsService";
import { PaymentAdapter } from "@/lib/services/PaymentAdapter";
import { AuditService } from "@/lib/services/AuditService";
import { config } from "@/lib/config";

// ==========================================
// CLIENT FACING (Booking Modal)
// ==========================================

export async function fetchAvailability(date: string): Promise<GeneratedSlot[]> {
  try {
    // Validate date format (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
    const { DatabaseService } = await import('@/lib/services/DatabaseService');
    const db = await DatabaseService.getContext();
    return fetchEngineAvailability(date, db);
  } catch (error) {
    console.error("[ACTION] Error fetching availability:", error);
    return [];
  }
}

export async function createPendingAppointment(
  date: string,
  blockStartTime: string,
  blockEndTime: string,
  patientData: Omit<Patient, 'id' | 'createdAt'>,
  packageData?: { packageName: string, packagePrice: number, consultationType: string, optionalAddons?: string[], discount?: number },
  forceNewPatient?: boolean,
  forceExistingPatientId?: string
) {
  try {
    // Artificial delay for UX
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Basic Input Validation
    if (!date || !blockStartTime || !blockEndTime) {
      throw new Error("Missing booking time parameters.");
    }
    if (!patientData.fullName || !patientData.phone) {
      throw new Error("Missing required patient information.");
    }

    const result = await BookingService.initiateBookingLock(
      date, 
      blockStartTime, 
      blockEndTime, 
      patientData, 
      packageData,
      forceNewPatient,
      forceExistingPatientId
    );
    
    // We do NOT revalidatePath yet because it's only pending.
    
    return result;
  } catch (error: unknown) {
    console.error("[ACTION] Booking error:", error);
    return { success: false, error: (error instanceof Error ? error.message : null) || "Failed to initiate booking." };
  }
}

export async function createPaymentIntent(amount: number, bookingReference: string) {
  try {
    const order = await PaymentAdapter.createMockOrder(amount, 'INR', bookingReference);
    return { success: true, orderId: order.id };
  } catch (e: unknown) {
    console.error("[createPaymentIntent] Error:", e);
    return { success: false, error: "Failed to create payment intent." };
  }
}

export async function verifyPaymentWebhook(appointmentId: string, reservationToken: string, status: 'success' | 'failure' = 'success') {
  try {
    const db = await readDb();
    const appt = db.appointments.find((a: Appointment) => a.id === appointmentId);
    if (!appt) return { success: false, error: "Appointment not found." };
    
    if (appt.reservationToken !== reservationToken) {
      return { success: false, error: "Unauthorized." };
    }

    if (appt.status === 'Expired') {
      return { success: false, error: "Reservation has expired." };
    }

    if (status === 'success') {
      appt.paymentStatus = 'Paid';
      appt.status = 'Booked';
      
      const transactionId = crypto.randomUUID();
      const receiptNumber = `RCT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      
      appt.transactionId = transactionId;
      appt.receiptNumber = receiptNumber;

      // Update or create Invoice
      if (!db.invoices) db.invoices = [];
      let invoice = db.invoices.find((i: Invoice) => i.appointmentId === appointmentId);
      if (!invoice) {
        invoice = {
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
        };
        db.invoices.push(invoice);
      } else {
        invoice.status = 'Paid';
        invoice.updatedAt = new Date().toISOString();
      }
      
      appt.invoiceNumber = invoice.id;
      
      if (!appt.timeline) appt.timeline = [];
      appt.timeline.push({
        timestamp: new Date().toISOString(),
        action: `Payment verified. TXN: ${transactionId}, Receipt: ${receiptNumber}`,
        author: 'System'
      });
      
      // Dual-write Supabase updates
      try {
        const apptRepo = new AppointmentsRepository();
        await apptRepo.update(appointmentId, { 
          paymentStatus: 'Paid',
          status: 'Booked',
          transactionId,
          receiptNumber,
          invoiceNumber: invoice.id
        });

        const invoiceRepo = new InvoicesRepository();
        // Check if invoice exists in Supabase first
        const existingInvoice = await invoiceRepo.findByAppointment(appointmentId);
        if (existingInvoice) {
           await invoiceRepo.update(existingInvoice.id, { status: 'Paid', updatedAt: new Date().toISOString() });
        } else {
           await invoiceRepo.create(invoice as Invoice);
        }

        // Persist Payment to Supabase
        const paymentRepo = new PaymentsRepository();
        await paymentRepo.create({
          id: transactionId,
          appointment_id: appt.id,
          patient_id: appt.patientId,
          gateway: 'mock_gateway',
          gateway_transaction_id: transactionId,
          currency: 'INR',
          amount: appt.packagePrice || 0,
          payment_status: 'Paid',
          payment_method: 'Card', // Assumption based on mock
          paid_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

        // Persist Timeline events to Supabase
        await PatientService.addTimelineEvent(appt.patientId, 'Consultation Booked', 'System', appointmentId);
        await PatientService.addTimelineEvent(appt.patientId, `Payment verified. TXN: ${transactionId}, Receipt: ${receiptNumber}`, 'System', appointmentId);
      } catch (e) {
        console.error('[verifyPaymentWebhook] Failed to persist updates to Supabase:', e);
      }
      
      await AuditService.log('Payment Completed', 'Payment', transactionId, 'System Webhook');
    } else {
      appt.paymentStatus = 'Failed';
      if (!appt.timeline) appt.timeline = [];
      appt.timeline.push({
        timestamp: new Date().toISOString(),
        action: 'Payment failed via webhook',
        author: 'System'
      });
      
      // Dual-write Supabase updates
      try {
        const apptRepo = new AppointmentsRepository();
        await apptRepo.updatePaymentStatus(appointmentId, 'Failed');
        await PatientService.addTimelineEvent(appt.patientId, 'Payment failed via webhook', 'System', appointmentId);
      } catch (e) {
        console.error('[verifyPaymentWebhook] Failed to persist payment failure to Supabase:', e);
      }
      
      await AuditService.log('Payment Failed', 'Appointment', appointmentId, 'System Webhook');
    }
    
    await writeDb(db);
    revalidatePath("/admin");
    
    return { success: true };
  } catch (e: unknown) {
    console.error("[verifyPaymentWebhook] Error:", e);
    return { success: false, error: "Webhook verification failed." };
  }
}

export async function checkDuplicatePatientAction(phone: string, email: string) {
  const db = readDb();
  const sanitizedPhone = phone.trim();
  const sanitizedEmail = email ? email.toLowerCase().trim() : '';
  
  // Step 1: Check by Phone
  const phoneMatch = db.patients.find((p: Patient) => p.phone === sanitizedPhone);
  
  // Step 2: Check by Email
  const emailMatch = sanitizedEmail 
    ? db.patients.find((p: Patient) => p.email && p.email.toLowerCase() === sanitizedEmail) 
    : null;
  
  // Case A: Same Phone AND Same Email → same patient → auto-link (no warning needed)
  if (phoneMatch && emailMatch && phoneMatch.id === emailMatch.id) {
    return { duplicate: true, autoLink: true, patient: phoneMatch, matchedOn: 'Phone & Email' };
  }
  
  // Case A variant: Phone matches, no email match → auto-link
  if (phoneMatch && !emailMatch) {
    return { duplicate: true, autoLink: true, patient: phoneMatch, matchedOn: 'Phone' };
  }
  
  // Case A variant: Email matches, no phone match → auto-link
  if (!phoneMatch && emailMatch) {
    return { duplicate: true, autoLink: true, patient: emailMatch, matchedOn: 'Email' };
  }
  
  // Case B/C: Conflicting matches — phone matches one patient, email matches another
  // Return the phone match as primary (phone has higher priority)
  if (phoneMatch && emailMatch && phoneMatch.id !== emailMatch.id) {
    return { duplicate: true, autoLink: false, patient: phoneMatch, matchedOn: 'Phone', 
             conflictPatient: emailMatch, conflictField: 'Email' };
  }
  
  // Case D/E: No phone or email match → no duplicate
  return { duplicate: false };
}

// ==========================================
// ADMIN DASHBOARD
// ==========================================

export async function fetchMonthStatus(year: number, month: number) {
  if (typeof year !== 'number' || typeof month !== 'number') return {};
  const { DatabaseService } = await import('@/lib/services/DatabaseService');
  const db = await DatabaseService.getContext();
  return getEngineMonthStatus(year, month, db);
}

  export async function fetchDashboardData() {
    try {
      let appointments = await BookingService.getAppointmentsWithPatients();
      let patients = await PatientService.getAllPatients();
      const settings = await SettingsService.getSettings();
      const overrides = await AvailabilityService.getOverrides();
      
      const db = await readDb();
      let invoices = db.invoices || [];
      let recommendations = db.recommendations || [];

      if (!config.app.demoMode) {
        appointments = appointments.filter(a => !a.isDemo);
        patients = patients.filter(p => !p.isDemo);
        
        // Find which patient IDs are demo
        const demoPatientIds = new Set((db.patients || []).filter((p: Patient) => p.isDemo).map((p: Patient) => p.id));
        
        // Filter invoices & recommendations related to demo records
        invoices = invoices.filter((i: { patientId: string }) => !demoPatientIds.has(i.patientId));
        recommendations = recommendations.filter((r: { patientId: string }) => !demoPatientIds.has(r.patientId));
      }
  
      return {
        appointments,
        patients,
        settings,
        overrides,
        invoices,
        recommendations
      };
    } catch (error) {
      console.error("[ACTION] Dashboard data fetch error:", error);
      return { appointments: [], patients: [], settings: null, overrides: [], invoices: [], recommendations: [] };
  }
}

export async function updateAppointmentStatusAction(id: string, status: AppointmentStatus) {
  if (!id || !status) return false;
  const success = await BookingService.updateStatus(id, status);
  if (success) {
    await AuditService.log(`Status changed to ${status}`, 'Appointment', id, 'Admin');
    revalidatePath("/admin");
  }
  return success;
}

export async function updatePaymentStatusAction(id: string, paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'Refunded') {
  if (!id || !paymentStatus) return false;
  const appointment = await BookingService.getAppointment(id);
  if (!appointment) return false;
  
  appointment.paymentStatus = paymentStatus;
  const db = readDb();
  const idx = db.appointments.findIndex((a: Appointment) => a.id === id);
  if (idx !== -1) {
    db.appointments[idx].paymentStatus = paymentStatus;
    
    // Add timeline event
    if (!db.appointments[idx].timeline) db.appointments[idx].timeline = [];
    db.appointments[idx].timeline.push({
      timestamp: new Date().toISOString(),
      action: `Payment status marked as ${paymentStatus}`,
      author: "System / Admin"
    });
    
    // Also push to Patient timeline
    const patientIdx = db.patients.findIndex((p: Patient) => p.id === appointment.patientId);
    if (patientIdx !== -1) {
      if (!db.patients[patientIdx].timeline) db.patients[patientIdx].timeline = [];
      db.patients[patientIdx].timeline.push({
        timestamp: new Date().toISOString(),
        action: `Payment status for ${appointment.packageName || 'Package'} marked as ${paymentStatus}`,
        author: "System / Admin"
      });
    }

    await AuditService.log(`Payment Status Updated to ${paymentStatus}`, 'Appointment', id, 'Admin');

    writeDb(db);
    revalidatePath("/admin");
    revalidatePath(`/admin/patients/${appointment.patientId}`);
    return true;
  }
  return false;
}

export async function addManualPaymentAction(patientId: string, packageName: string, packagePrice: number) {
  if (!patientId || !packageName) return false;
  const db = readDb();
  
  const newAppointment: Appointment = {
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
    timeline: [{
      timestamp: new Date().toISOString(),
      action: `Payment of ₹${packagePrice} recorded for ${packageName}`,
      author: "System / Admin"
    }]
  };
  
  db.appointments.push(newAppointment);
  await AuditService.log(`Manual Payment Added (${packageName})`, 'Appointment', newAppointment.id, 'Admin');

  // Add to patient timeline
  const patientIdx = db.patients.findIndex((p: Patient) => p.id === patientId);
  if (patientIdx !== -1) {
    if (!db.patients[patientIdx].timeline) db.patients[patientIdx].timeline = [];
    db.patients[patientIdx].timeline.push({
      timestamp: new Date().toISOString(),
      action: `Manual payment of ₹${packagePrice} recorded for ${packageName}`,
      author: "System / Admin"
    });
  }

  writeDb(db);
  
  revalidatePath("/admin");
  revalidatePath(`/admin/patients/${patientId}`);
  return true;
}

export async function deleteAppointmentAction(id: string) {
  if (!id) return false;
  const success = await BookingService.deleteAppointment(id);
  if (success) revalidatePath("/admin");
  return success;
}

export async function saveSettingsAction(newSettings: Partial<Settings>) {
  if (!newSettings) return false;
  const success = await SettingsService.updateSettings(newSettings);
  if (success) revalidatePath("/admin");
  return success;
}

export async function addOverrideAction(override: Omit<ScheduleOverride, 'id'>) {
  if (!override.type || !override.startDate || !override.reason) return false;
  const success = await AvailabilityService.addOverride(override);
  if (success) revalidatePath("/admin");
  return success;
}

export async function removeOverrideAction(id: string) {
  if (!id) return false;
  const success = await AvailabilityService.removeOverride(id);
  if (success) revalidatePath("/admin");
  return success;
}

export async function updateOverrideStatusAction(id: string, status: 'Active' | 'Cancelled' | 'Completed') {
  if (!id || !status) return false;
  const success = await AvailabilityService.updateOverrideStatus(id, status);
  if (success) revalidatePath("/admin");
  return success;
}

export async function deletePatientAction(patientId: string) {
  if (!patientId) return { success: false };
  const success = await PatientService.deletePatient(patientId);
  if (success) {
    revalidatePath("/admin/patients");
    revalidatePath("/admin");
    return { success: true };
  }
  return { success: false };
}

// ==========================================
// ADMIN APPOINTMENT DETAILS
// ==========================================

export async function fetchAppointmentDetails(id: string) {
  if (!id) return null;
  const appointment = await BookingService.getAppointment(id);
  if (!appointment) return null;
  
  const patient = await PatientService.getPatientById(appointment.patientId);
  return { ...appointment, patient };
}

export async function addInternalNoteAction(id: string, notes: string) {
  if (!id || typeof notes !== 'string') return false;
  const success = await BookingService.addInternalNote(id, notes);
  if (success) revalidatePath(`/admin/appointments/${id}`);
  return success;
}

export async function editAppointmentPatientAction(appointmentId: string, updatedPatientData: Partial<Patient>) {
  if (!appointmentId || !updatedPatientData) return false;
  
  const appointment = await BookingService.getAppointment(appointmentId);
  if (!appointment) return false;
  
  const success = await PatientService.updatePatient(appointment.patientId, updatedPatientData);
  if (success) {
    // Add timeline event
    // Note: To keep things clean, we can rely on PatientService update logic, 
    // but BookingService handles appointment timelines. 
    // For now we'll just revalidate.
    revalidatePath(`/admin/appointments/${appointmentId}`);
    return true;
  }
  return false;
}

export async function rescheduleAppointmentAction(
  appointmentId: string,
  newDate: string,
  newBlockStartTime: string,
  newBlockEndTime: string
) {
  if (!appointmentId || !newDate || !newBlockStartTime || !newBlockEndTime) {
    return { success: false, error: "Missing required parameters." };
  }
  
  const result = await BookingService.rescheduleAppointment(appointmentId, newDate, newBlockStartTime, newBlockEndTime);
  if (result.success) {
    revalidatePath(`/admin/appointments/${appointmentId}`);
    revalidatePath("/admin");
  }
  return result;
}

export async function bulkUpdateStatusAction(ids: string[], status: AppointmentStatus) {
  if (!Array.isArray(ids) || !status) return false;
  
  let updated = false;
  for (const id of ids) {
    const success = await BookingService.updateStatus(id, status);
    if (success) updated = true;
  }
  
  if (updated) {
    revalidatePath("/admin");
    return true;
  }
  return false;
}

export async function bulkDeleteAppointmentsAction(ids: string[]) {
  if (!Array.isArray(ids)) return false;
  
  let deleted = false;
  for (const id of ids) {
    const success = await BookingService.deleteAppointment(id);
    if (success) deleted = true;
  }
  
  if (deleted) {
    revalidatePath("/admin");
    return true;
  }
  return false;
}

// ==========================================
// PATIENT INTAKE & LEAD MANAGEMENT
// ==========================================

export async function submitIntakeFormAction(payload: Partial<Patient> & { patientId?: string, appointmentId?: string, heightCm?: number, weightKg?: number, bmi?: number }) {
  try {
    if (!payload.fullName || !payload.phone) {
      throw new Error("Missing required patient information (Name and Phone).");
    }

    let patientId = payload.patientId;
    
    // Create/update the patient profile
    const patientData = {
      ...payload,
      leadSource: payload.leadSource || 'Website Intake',
      status: payload.status || 'Lead'
    };
    
    if (patientId) {
      // Just update demographic & lifestyle details
      await PatientService.updatePatient(patientId, patientData);
    } else {
      patientId = await PatientService.upsertPatient(patientData as Omit<Patient, "id" | "createdAt">);
    }
    
    // Add new Measurement record
    await PatientService.addMeasurement({
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      patientId,
      appointmentId: payload.appointmentId,
      height: payload.heightCm || 0,
      weight: payload.weightKg || 0,
      bmi: payload.bmi,
    });
    
    revalidatePath("/admin/patients");
    revalidatePath("/admin");
    
    return { success: true, patientId };
  } catch (error: unknown) {
    console.error("[ACTION] Intake Form error:", error);
    return { success: false, error: (error instanceof Error ? error.message : null) || "Failed to submit intake form." };
  }
}
