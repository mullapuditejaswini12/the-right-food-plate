/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { revalidatePath } from "next/cache";
import { AppointmentStatus, Patient, ScheduleOverride, Settings, Appointment, Invoice, mapLeadSource } from "@/lib/db";
import { generateSlotsForDate as fetchEngineAvailability, getMonthStatus as getEngineMonthStatus, GeneratedSlot } from "@/lib/scheduling";
import { BookingService } from "@/lib/services/BookingService";
import { PatientService } from "@/lib/services/PatientService";
import { AvailabilityService } from "@/lib/services/AvailabilityService";
import { SettingsService } from "@/lib/services/SettingsService";
import { PaymentAdapter } from "@/lib/services/PaymentAdapter";
import { AuditService } from "@/lib/services/AuditService";
import { config } from "@/lib/config";
import { requireAdmin } from "./auth";

// ==========================================
// CLIENT FACING (Booking Modal)
// ==========================================

export async function fetchAvailability(date: string): Promise<GeneratedSlot[]> {
  try {
    // Validate date format (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
    const context = await BookingService.buildSchedulingContext();
    return fetchEngineAvailability(date, context);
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
  forceExistingPatientId?: string,
  analyticsData?: { leadSource?: any, utmSource?: string, utmMedium?: string, utmCampaign?: string, utmContent?: string }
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
      forceExistingPatientId,
      analyticsData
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
    const result = await BookingService.verifyPayment(appointmentId, reservationToken, status);
    if (!result.success) return result;

    revalidatePath("/admin");

    return { success: true };
  } catch (e: unknown) {
    console.error("[verifyPaymentWebhook] Error:", e);
    return { success: false, error: "Webhook verification failed." };
  }
}

export async function checkDuplicatePatientAction(phone: string, email: string) {
  const allPatients = await PatientService.getAllPatients();
  const sanitizedPhone = phone.trim();
  const sanitizedEmail = email ? email.toLowerCase().trim() : '';

  // Step 1: Check by Phone
  const phoneMatch = allPatients.find((p: Patient) => p.phone === sanitizedPhone);

  // Step 2: Check by Email
  const emailMatch = sanitizedEmail
    ? allPatients.find((p: Patient) => p.email && p.email.toLowerCase() === sanitizedEmail)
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
    return {
      duplicate: true, autoLink: false, patient: phoneMatch, matchedOn: 'Phone',
      conflictPatient: emailMatch, conflictField: 'Email'
    };
  }

  // Case D/E: No phone or email match → no duplicate
  return { duplicate: false };
}

// ==========================================
// ADMIN DASHBOARD
// ==========================================

export async function fetchMonthStatus(year: number, month: number) {
  await requireAdmin();
  if (typeof year !== 'number' || typeof month !== 'number') return {};
  const context = await BookingService.buildSchedulingContext();
  return getEngineMonthStatus(year, month, context);
}

export async function fetchDashboardData() {
  try {
    await requireAdmin();
    return await BookingService.getDashboardData();
  } catch (error) {
    console.error("[ACTION] Dashboard data fetch error:", error);
    return { appointments: [], patients: [], settings: null, overrides: [], invoices: [], recommendations: [] };
  }
}

export async function updateAppointmentStatusAction(id: string, status: AppointmentStatus) {
  await requireAdmin();
  if (!id || !status) return { success: false, error: "Missing required fields" };
  try {
    const success = await BookingService.updateStatus(id, status);
    if (success) {
      await AuditService.log(`Status changed to ${status}`, 'Appointment', id, 'Admin');
      revalidatePath("/admin");
    }
    return { success };
  } catch (e: any) {
    return { success: false, error: e.message || "Failed to update status" };
  }
}

export async function updatePaymentStatusAction(id: string, paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'Refunded') {
  await requireAdmin();
  if (!id || !paymentStatus) return false;
  const appointment = await BookingService.getAppointment(id);
  if (!appointment) return false;

  const success = await BookingService.updatePaymentStatus(id, paymentStatus);
  if (success) {
    revalidatePath("/admin");
    revalidatePath(`/admin/patients/${appointment.patientId}`);
  }
  return success;
}

export async function addManualPaymentAction(patientId: string, packageName: string, packagePrice: number) {
  await requireAdmin();
  if (!patientId || !packageName) return false;
  const success = await BookingService.createManualPayment(patientId, packageName, packagePrice);
  if (success) {
    revalidatePath("/admin");
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

export async function deleteAppointmentAction(id: string) {
  await requireAdmin();
  if (!id) return false;
  const success = await BookingService.deleteAppointment(id);
  if (success) revalidatePath("/admin");
  return success;
}

export async function saveSettingsAction(newSettings: Partial<Settings>) {
  await requireAdmin();
  if (!newSettings) return false;
  const success = await SettingsService.updateSettings(newSettings);
  if (success) revalidatePath("/admin");
  return success;
}

export async function addOverrideAction(override: Omit<ScheduleOverride, 'id'>) {
  await requireAdmin();
  if (!override.type || !override.startDate || !override.reason) return false;
  const success = await AvailabilityService.addOverride(override);
  if (success) revalidatePath("/admin");
  return success;
}

export async function removeOverrideAction(id: string) {
  await requireAdmin();
  if (!id) return false;
  const success = await AvailabilityService.removeOverride(id);
  if (success) revalidatePath("/admin");
  return success;
}

export async function updateOverrideStatusAction(id: string, status: 'Active' | 'Cancelled' | 'Completed') {
  await requireAdmin();
  if (!id || !status) return false;
  const success = await AvailabilityService.updateOverrideStatus(id, status);
  if (success) revalidatePath("/admin");
  return success;
}

export async function deletePatientAction(patientId: string) {
  await requireAdmin();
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
  await requireAdmin();
  if (!id) return null;
  const appointment = await BookingService.getAppointment(id);
  if (!appointment) return null;

  const patient = await PatientService.getPatientById(appointment.patientId);
  return { ...appointment, patient };
}

export async function addInternalNoteAction(id: string, notes: string) {
  await requireAdmin();
  if (!id || typeof notes !== 'string') return false;
  const success = await BookingService.addInternalNote(id, notes);
  if (success) revalidatePath(`/admin/appointments/${id}`);
  return success;
}

export async function editAppointmentPatientAction(appointmentId: string, updatedPatientData: Partial<Patient>) {
  await requireAdmin();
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
  await requireAdmin();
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
  await requireAdmin();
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
  await requireAdmin();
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
      leadSource: mapLeadSource(payload.leadSource as string),
      status: payload.status || 'Lead'
    };

    if (patientId) {
      // Just update demographic & lifestyle details
      await PatientService.updatePatient(patientId, patientData as Partial<Patient>);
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
