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
import { z } from "zod";

// ==========================================
// ZOD INTAKE FORM VALIDATION SCHEMA
// ==========================================
// Mirrors existing IntakeForm client-side validation bounds.

const intakeFormSchema = z.object({
  // Required fields
  fullName: z.string().min(1, "Full name is required.").max(200),
  phone: z.string().min(1, "Phone number is required.").max(30),
  email: z.string().email("Invalid email address.").max(200),

  // Validated optional demographics
  age: z.number().int().min(0, "Age must be at least 0.").max(120, "Age must be at most 120.").optional().nullable(),
  gender: z.enum(["Male", "Female", "Other", ""]).optional(),
  city: z.string().max(200).optional(),
  occupation: z.string().max(200).optional(),

  // Measurements — required by existing form (*), validated with existing bounds
  heightCm: z.number().min(40, "Height must be at least 40 cm.").max(250, "Height must be at most 250 cm."),
  weightKg: z.number().min(1, "Weight must be at least 1 kg.").max(500, "Weight must be at most 500 kg."),
  bmi: z.number().min(1).max(100).optional().nullable(),

  // Raw display values persisted on patient record
  height: z.string().max(20).optional(),
  weight: z.string().max(20).optional(),

  // Lifestyle — all optional selects/text
  foodPreference: z.string().max(100).optional(),
  exerciseFrequency: z.string().max(100).optional(),
  sleepDuration: z.string().max(100).optional(),
  waterIntake: z.string().max(100).optional(),
  workingHours: z.string().max(100).optional(),

  // Medical & Goals
  medicalConditions: z.array(z.string().max(100)).max(20).optional(),
  medicalCondition: z.string().max(500).optional(),
  goals: z.array(z.string().max(100)).max(20).optional(),
  concern: z.string().max(500).optional(),
  allergies: z.string().max(2000).optional(),
  currentMedications: z.string().max(2000).optional(),
  additionalNotes: z.string().max(5000).optional(),

  // CRM/Meta
  leadSource: z.string().max(100).optional(),
  status: z.string().max(50).optional(),
  notes: z.string().max(5000).optional(),
});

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

export async function fetchMonthStatus(year: number, month: number) {
  if (typeof year !== 'number' || typeof month !== 'number') return {};
  const context = await BookingService.buildSchedulingContext();
  return getEngineMonthStatus(year, month, context);
}

export async function createPendingAppointment(
  date: string,
  blockStartTime: string,
  blockEndTime: string,
  patientData: Omit<Patient, 'id' | 'createdAt'>,
  packageId?: string,
  forceNewPatient?: boolean,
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

    // Secure Identity Resolution
    const { AuthService } = await import("@/lib/services/AuthService");
    const session = await AuthService.getSession();
    const secureExistingPatientId = session?.patientId || undefined;

    const result = await BookingService.initiateBookingLock(
      date,
      blockStartTime,
      blockEndTime,
      patientData,
      packageId,
      forceNewPatient,
      secureExistingPatientId,
      analyticsData
    );

    // We do NOT revalidatePath yet because it's only pending.

    return result;
  } catch (error: unknown) {
    console.error("[ACTION] Booking error:", error);
    return { success: false, error: (error instanceof Error ? error.message : null) || "Failed to initiate booking." };
  }
}

export async function createPaymentIntent(appointmentId: string) {
  console.trace("[APPOINTMENT-PAYMENT] createPaymentIntent called with id:", appointmentId);
  try {
    const { DatabaseService } = await import("@/lib/services/DatabaseService");
    const appointment = await DatabaseService.appointments.findById(appointmentId);

    if (!appointment || !appointment.packagePrice) {
      throw new Error("Invalid appointment or missing package price.");
    }

    if (appointment.paymentStatus === 'Paid') {
      throw new Error("Appointment is already paid.");
    }

    const { PaymentAdapter } = await import("@/lib/services/PaymentAdapter");

    // Fetch patient info for customer details
    const patient = appointment.patientId
      ? await DatabaseService.patients.findById(appointment.patientId)
      : null;

    const customerDetails = {
      id: appointment.patientId || 'guest',
      name: patient?.fullName || 'Guest User',
      email: patient?.email || 'guest@example.com',
      phone: patient?.phone || '9999999999'
    };

    let finalOrderId = appointment.bookingReference;
    let finalSessionId = '';
    let finalAmount = appointment.packagePrice;
    let finalCurrency = 'INR';
    let needsNewOrder = true;

    // Check existing order
    if (finalOrderId) {
      try {
        const existingOrder = await PaymentAdapter.getOrder(finalOrderId);
        if (existingOrder) {
          if (existingOrder.order_status === 'PAID') {
             return { success: false, error: "Payment is already completed." };
          }
          if (existingOrder.order_status === 'ACTIVE') {
             needsNewOrder = false;
             finalSessionId = existingOrder.payment_session_id;
             finalAmount = existingOrder.order_amount;
             finalCurrency = existingOrder.order_currency;
          }
        }
      } catch (err) {
        // Ignored, we'll just create a new one
      }
    }

    if (needsNewOrder) {
      finalOrderId = `cf_${appointment.id.substring(0,8)}_${Date.now()}`;
      const order = await PaymentAdapter.createOrder(
        appointment.packagePrice,
        'INR',
        finalOrderId,
        customerDetails,
        appointment.id
      );
      finalOrderId = order.order_id;
      finalSessionId = order.payment_session_id;
      finalAmount = order.order_amount;
      finalCurrency = order.order_currency;

      // Save Cashfree order ID to bookingReference
      await DatabaseService.appointments.update(appointment.id, {
        bookingReference: finalOrderId
      });
    }

    return {
      success: true,
      orderId: finalOrderId,
      paymentSessionId: finalSessionId,
      amount: finalAmount,
      currency: finalCurrency
    };
  } catch (e: unknown) {
    console.error("[createPaymentIntent] Error:", e);
    return { success: false, error: "Failed to create payment intent." };
  }
}

export async function verifyCashfreePaymentAction(orderId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { DatabaseService } = await import('@/lib/services/DatabaseService');
    const { PaymentAdapter } = await import('@/lib/services/PaymentAdapter');
    const { BookingService } = await import('@/lib/services/BookingService');

    // 1. Fetch the exact order from Cashfree using secret API
    const cfOrder = await PaymentAdapter.getOrder(orderId);
    if (!cfOrder || cfOrder.order_status !== 'PAID') {
      return { success: false, error: "Payment is not verified as PAID." };
    }

    // 2. Fetch the payments for this order to find the successful transaction ID
    const payments = await PaymentAdapter.getOrderPayments(orderId);
    const successfulPayment = payments.find((p: { payment_status: string, cf_payment_id: string }) => p.payment_status === 'SUCCESS');
    const cfPaymentId = successfulPayment ? successfulPayment.cf_payment_id : 'unknown';

    // 3. Load appointment using the trusted server-side order ID (bookingReference)
    const appointments = await DatabaseService.appointments.listAll();
    const appointment = appointments.find(a => a.bookingReference === orderId);

    if (!appointment) {
      return { success: false, error: "Appointment not found for this order." };
    }

    // 4. Validate Amount and Currency
    if (cfOrder.order_amount !== appointment.packagePrice) {
      return { success: false, error: "Amount mismatch detected." };
    }
    if (cfOrder.order_currency !== 'INR') {
      return { success: false, error: "Currency mismatch detected." };
    }

    // 5. Fulfill Payment
    const paymentData = {
      gatewayTransactionId: cfPaymentId,
      gatewayOrderId: orderId,
      amount: appointment.packagePrice || 0, // Using server-side authoritative price
      currency: 'INR',
      patientId: appointment.patientId
    };

    const result = await BookingService.fulfillVerifiedPayment(appointment.id, paymentData);
    if (!result.success) return result;

    revalidatePath("/admin");
    return { success: true };
  } catch (e: unknown) {
    console.error("[verifyCashfreePaymentAction] Error:", e);
    return { success: false, error: "Checkout verification failed." };
  }
}

export async function verifyInvoiceCashfreePaymentAction(orderId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { DatabaseService } = await import('@/lib/services/DatabaseService');
    const { PaymentAdapter } = await import('@/lib/services/PaymentAdapter');
    const { BookingService } = await import('@/lib/services/BookingService');
    const { revalidatePath } = await import('next/cache');

    // 1. Fetch the exact order from Cashfree using secret API
    const cfOrder = await PaymentAdapter.getOrder(orderId);
    if (!cfOrder || cfOrder.order_status !== 'PAID') {
      return { success: false, error: "Payment is not verified as PAID." };
    }

    // 2. Fetch the payments for this order to find the successful transaction ID
    const payments = await PaymentAdapter.getOrderPayments(orderId);
    const successfulPayment = payments.find((p: { payment_status: string, cf_payment_id: string }) => p.payment_status === 'SUCCESS');
    const cfPaymentId = successfulPayment ? successfulPayment.cf_payment_id : 'unknown';

    // 3. Find invoice by order ID (invoiceNumber or id)
    const invoiceId = cfOrder.order_tags?.invoice_id;
    if (!invoiceId) {
      return { success: false, error: "Order is missing invoice_id in order_tags." };
    }

    const invoices = await DatabaseService.invoices.findAll();
    const invoice = invoices.find(i => i.id === invoiceId);

    if (!invoice) {
      return { success: false, error: "Invoice not found for this order." };
    }

    // 4. Validate Amount and Currency
    if (cfOrder.order_amount !== invoice.finalTotal) {
      return { success: false, error: "Amount mismatch detected." };
    }
    if (cfOrder.order_currency !== 'INR') {
      return { success: false, error: "Currency mismatch detected." };
    }

    // 5. Check Idempotency
    if (invoice.status === 'Paid') {
      return { success: true };
    }

    // 6. Fulfill Payment safely
    const recommendationId = cfOrder.order_tags?.recommendation_id;
    const paymentData = {
      gatewayTransactionId: String(cfPaymentId),
      gatewayOrderId: String(orderId),
      amount: invoice.finalTotal || 0,
      currency: 'INR',
      patientId: invoice.patientId,
      recommendationId
    };

    const result = await BookingService.fulfillInvoicePayment(invoice.id, paymentData);
    if (!result.success) return result;

    revalidatePath("/admin");
    return { success: true };
  } catch (err: unknown) {
    console.error("[verifyInvoiceCashfreePaymentAction] Error:", err instanceof Error ? err.message : err);
    return { success: false, error: "Checkout verification failed." };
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

export async function fetchDashboardData() {
  await requireAdmin();
  try {
    return await BookingService.getDashboardData();
  } catch (error) {
    console.error("[ACTION] Dashboard data fetch error:", error);
    return { appointments: [], patients: [], settings: null, overrides: [], invoices: [], recommendations: [], payments: [] };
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
  // Legacy shim — kept for backward compatibility but delegates to new service
  await requireAdmin();
  if (!patientId || !packageName) return false;
  const success = await BookingService.createManualPayment(patientId, packageName, packagePrice);
  if (success) {
    revalidatePath("/admin");
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

// ==========================================
// PHASE 2: MANUAL PAYMENT (NEW ARCHITECTURE)
// ==========================================

const UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

const manualPaymentSchema = z.object({
  patientId: z.string().trim().regex(UUID_REGEX, { message: 'Invalid patient ID.' }),
  planId: z.string().trim().regex(UUID_REGEX, { message: 'Invalid plan ID.' }),
  paymentMethod: z.enum(['cash', 'upi', 'bank_transfer'], {
    message: 'Payment method must be cash, upi, or bank_transfer.'
  }),
  idempotencyKey: z.string().trim().regex(UUID_REGEX, { message: 'Invalid idempotency key.' }),
  appointmentId: z.string().trim().regex(UUID_REGEX, { message: 'Invalid appointment ID.' }).optional().or(z.literal('')),
});

/**
 * Phase 2: Record a manual payment with server-side price validation.
 * Creates Payment + Invoice + Timeline Event.
 * Price comes from the packages table, NEVER from the client.
 */
export async function recordManualPaymentAction(
  data: {
    patientId: string;
    planId: string;
    paymentMethod: 'cash' | 'upi' | 'bank_transfer';
    idempotencyKey: string;
    appointmentId?: string;
  }
) {
  try {
    // 1. Admin authentication
    await requireAdmin();

    // 2. Zod validation
    const parsed = manualPaymentSchema.safeParse(data);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return { success: false, error: firstIssue?.message || 'Invalid input.' };
    }

    // 3. Delegate to ManualPaymentService (handles all business logic)
    const { ManualPaymentService } = await import('@/lib/services/ManualPaymentService');
    const result = await ManualPaymentService.recordManualPayment(parsed.data);

    // 4. Revalidate CRM paths
    revalidatePath("/admin");
    revalidatePath(`/admin/patients/${data.patientId}`);

    return {
      success: true,
      payment: {
        id: result.payment.id,
        amount: result.payment.amount,
        currency: result.payment.currency,
        payment_method: result.payment.payment_method,
        payment_status: result.payment.payment_status,
        paid_at: result.payment.paid_at,
      },
      invoice: {
        id: result.invoice.id,
        invoiceNumber: result.invoiceNumber,
        finalTotal: result.invoice.finalTotal,
        status: result.invoice.status,
      },
      planName: result.planName,
    };
  } catch (error: unknown) {
    console.error('[ACTION] recordManualPaymentAction error:', error);
    return {
      success: false,
      error: (error instanceof Error ? error.message : null) || 'Failed to record payment.',
    };
  }
}

/**
 * Phase 2: Fetch active consultation plans for the admin payment dropdown.
 */
export async function fetchActivePlansAction() {
  try {
    await requireAdmin();
    const { DatabaseService } = await import('@/lib/services/DatabaseService');
    const plans = await DatabaseService.packages.findAllActive();
    return plans.map(p => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: p.price,
      currency: p.currency || 'INR',
      duration_label: p.duration_label,
      requires_initial_consultation: p.requires_initial_consultation || false,
      is_active: p.is_active,
    }));
  } catch (error) {
    console.error('[ACTION] fetchActivePlansAction error:', error);
    return [];
  }
}

/**
 * Phase 2: Check if a patient is eligible for the Recommended Plan.
 */
export async function checkRecommendedEligibilityAction(patientId: string) {
  try {
    await requireAdmin();
    if (!patientId) return false;
    const { ManualPaymentService } = await import('@/lib/services/ManualPaymentService');
    return await ManualPaymentService.checkRecommendedPlanEligibility(patientId);
  } catch (error) {
    console.error('[ACTION] checkRecommendedEligibilityAction error:', error);
    return false;
  }
}

/**
 * Phase 2: Fetch actual payment and invoice records for a patient.
 * Used by the Payment tab KPI cards instead of deriving from appointments.
 */
export async function fetchPatientPaymentsAction(patientId: string) {
  try {
    await requireAdmin();
    if (!patientId) return { payments: [], invoices: [] };
    const { DatabaseService } = await import('@/lib/services/DatabaseService');
    const [payments, invoices] = await Promise.all([
      DatabaseService.payments.listByPatient(patientId),
      DatabaseService.invoices.findByPatient(patientId),
    ]);
    return { payments, invoices };
  } catch (error) {
    console.error('[ACTION] fetchPatientPaymentsAction error:', error);
    return { payments: [], invoices: [] };
  }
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

/**
 * Admin-only: Create a new patient with health assessment.
 * Protected by requireAdmin(). Uses PatientService.upsertPatient for duplicate handling.
 */
export async function adminSubmitIntakeAction(
  payload: Record<string, unknown>
) {
  // 1. Server-side admin authorization — throws/redirects if not admin
  await requireAdmin();

  try {
    // 2. Server-side Zod validation
    const parsed = intakeFormSchema.safeParse(payload);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return { success: false, error: firstIssue?.message || "Invalid form data." };
    }
    const data = parsed.data;

    // 3. Build patient data from validated input
    const patientData = {
      fullName: data.fullName,
      phone: data.phone,
      email: data.email,
      age: data.age ?? undefined,
      gender: data.gender || undefined,
      city: data.city || undefined,
      occupation: data.occupation || undefined,
      height: data.height || undefined,
      weight: data.weight || undefined,
      bmi: data.bmi ?? undefined,
      foodPreference: data.foodPreference || undefined,
      exerciseFrequency: data.exerciseFrequency || undefined,
      sleepDuration: data.sleepDuration || undefined,
      waterIntake: data.waterIntake || undefined,
      workingHours: data.workingHours || undefined,
      medicalCondition: data.medicalCondition || undefined,
      medicalConditions: data.medicalConditions || undefined,
      goals: data.goals || undefined,
      concern: data.concern || undefined,
      allergies: data.allergies || undefined,
      currentMedications: data.currentMedications || undefined,
      additionalNotes: data.additionalNotes || undefined,
      notes: data.notes ?? "",
      leadSource: mapLeadSource(data.leadSource),
      status: (data.status || 'Lead') as Patient['status'],
    };

    // 4. Create/link patient via existing upsertPatient (preserves duplicate logic)
    const patientId = await PatientService.upsertPatient(
      patientData as Omit<Patient, "id" | "createdAt">
    );

    // 5. Record measurement
    await PatientService.addMeasurement({
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      patientId,
      height: data.heightCm || 0,
      weight: data.weightKg || 0,
      bmi: data.bmi ?? undefined,
    });

    revalidatePath("/admin/patients");
    revalidatePath("/admin");

    return { success: true, patientId };
  } catch (error: unknown) {
    console.error("[ACTION] adminSubmitIntakeAction error:", error);
    return {
      success: false,
      error:
        (error instanceof Error ? error.message : null) ||
        "Failed to create patient.",
    };
  }
}

/**
 * Public: Submit intake form for an existing booking.
 * Authorization: reservationToken + appointmentId verified server-side.
 * patientId is NEVER trusted from the browser — resolved from appointment record.
 */
export async function publicSubmitIntakeAction(
  reservationToken: string,
  appointmentId: string,
  payload: Record<string, unknown>
) {
  try {
    // 1. Validate token & appointmentId presence
    if (!reservationToken || typeof reservationToken !== "string") {
      return { success: false, error: "Invalid reservation token." };
    }
    if (!appointmentId || typeof appointmentId !== "string") {
      return { success: false, error: "Invalid appointment ID." };
    }

    // 2. Lookup appointment
    const appointment = await BookingService.getAppointment(appointmentId);
    if (!appointment) {
      return { success: false, error: "Appointment not found." };
    }

    // 3. Verify reservation token matches
    if (appointment.reservationToken !== reservationToken) {
      return { success: false, error: "Invalid or expired assessment link." };
    }

    // 4. Resolve patient_id from appointment — NEVER from browser
    const patientId = appointment.patientId;
    if (!patientId) {
      return { success: false, error: "No patient associated with this appointment." };
    }

    // 5. Server-side Zod validation
    const parsed = intakeFormSchema.safeParse(payload);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return { success: false, error: firstIssue?.message || "Invalid form data." };
    }
    const data = parsed.data;

    // 6. Build patient update data
    const patientData: Partial<Patient> = {
      fullName: data.fullName,
      phone: data.phone,
      email: data.email,
      age: data.age ?? undefined,
      gender: data.gender || undefined,
      city: data.city || undefined,
      occupation: data.occupation || undefined,
      height: data.height || undefined,
      weight: data.weight || undefined,
      bmi: data.bmi ?? undefined,
      foodPreference: data.foodPreference || undefined,
      exerciseFrequency: data.exerciseFrequency || undefined,
      sleepDuration: data.sleepDuration || undefined,
      waterIntake: data.waterIntake || undefined,
      workingHours: data.workingHours || undefined,
      medicalCondition: data.medicalCondition || undefined,
      medicalConditions: data.medicalConditions || undefined,
      goals: data.goals || undefined,
      concern: data.concern || undefined,
      allergies: data.allergies || undefined,
      currentMedications: data.currentMedications || undefined,
      additionalNotes: data.additionalNotes || undefined,
      notes: data.notes ?? "",
      leadSource: mapLeadSource(data.leadSource),
      status: (data.status || 'Lead') as Patient['status'],
    };

    // 7. Update patient — uses server-resolved patientId only
    await PatientService.updatePatient(patientId, patientData);

    // 8. Record measurement
    await PatientService.addMeasurement({
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      patientId,
      appointmentId,
      height: data.heightCm || 0,
      weight: data.weightKg || 0,
      bmi: data.bmi ?? undefined,
    });

    revalidatePath("/admin/patients");
    revalidatePath("/admin");

    return { success: true, patientId };
  } catch (error: unknown) {
    console.error("[ACTION] publicSubmitIntakeAction error:", error);
    return {
      success: false,
      error:
        (error instanceof Error ? error.message : null) ||
        "Failed to submit intake form.",
    };
  }
}

export async function createInvoicePaymentIntent(invoiceId: string) {
  console.log("[INVOICE-PAYMENT] createInvoicePaymentIntent called with invoiceId:", invoiceId);
  try {
    const { DatabaseService } = await import("@/lib/services/DatabaseService");
    const invoice = await DatabaseService.invoices.findById(invoiceId);

    if (!invoice) {
      throw new Error("Invalid invoice.");
    }

    if (invoice.status === 'Paid') {
      return { success: false, error: "Payment is already completed." };
    }

    const { PaymentAdapter } = await import("@/lib/services/PaymentAdapter");
    const { supabase } = await import("@/lib/supabase/client");

    // Fetch patient info for customer details
    const patient = invoice.patientId
      ? await DatabaseService.patients.findById(invoice.patientId)
      : null;

    const customerDetails = {
      id: invoice.patientId || 'guest',
      name: patient?.fullName || 'Guest User',
      email: patient?.email || 'guest@example.com',
      phone: patient?.phone || '9999999999'
    };

    // Find the recommendation to pass down
    const { data: recData } = await supabase
      .from('recommendations')
      .select('id')
      .eq('patient_id', invoice.patientId)
      .eq('status', 'Pending')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    const recommendationId = recData?.id;

    // Use invoiceNumber as the base, or invoice.id
    const baseOrderId = invoice.invoiceNumber || invoice.id;
    let finalOrderId = baseOrderId;
    let finalSessionId = '';
    let finalAmount = invoice.finalTotal;
    let finalCurrency = 'INR';
    let needsNewOrder = true;

    // Try to get the existing order associated with this invoice base ID
    // Cashfree order IDs must be unique, so if we've recreated it before,
    // we need a way to know the latest active order ID. But Cashfree creates it by invoiceNumber.
    // Let's check the base one first.
    try {
      const existingOrder = await PaymentAdapter.getOrder(baseOrderId);
      if (existingOrder) {
        if (existingOrder.order_status === 'PAID') {
           return { success: true, alreadyPaid: true, paymentSessionId: null, orderId: existingOrder.order_id };
        }
        if (existingOrder.order_status === 'ACTIVE') {
           needsNewOrder = false;
           finalSessionId = existingOrder.payment_session_id;
           finalAmount = existingOrder.order_amount;
           finalCurrency = existingOrder.order_currency;
        } else {
           // Terminal order (e.g. EXPIRED), create a new one with a unique suffix
           finalOrderId = `${baseOrderId}_${Date.now()}`;
        }
      }
    } catch (err) {
      // Order doesn't exist yet, safe to create with baseOrderId
    }

    if (needsNewOrder) {
      const order = await PaymentAdapter.createOrder(
        invoice.finalTotal,
        'INR',
        finalOrderId,
        customerDetails,
        undefined, // appointmentId
        invoice.id, // invoiceId
        recommendationId
      );
      finalOrderId = order.order_id;
      finalSessionId = order.payment_session_id;
      finalAmount = order.order_amount;
      finalCurrency = order.order_currency;
    }

    return {
      success: true,
      orderId: finalOrderId,
      paymentSessionId: finalSessionId,
      amount: finalAmount,
      currency: finalCurrency
    };
  } catch (e: unknown) {
    console.error("[createInvoicePaymentIntent] Error:", e);
    return { success: false, error: "Failed to create invoice payment intent." };
  }
}
