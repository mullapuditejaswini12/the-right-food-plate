"use server";

import { revalidatePath } from "next/cache";
import { config } from "@/lib/config";
import { PatientService } from "@/lib/services/PatientService";
import { Measurement, LabReport, DietPlan, ConsultationNote } from "@/lib/db";
import { requireAdmin } from "./auth";

export async function fetchPatientData(id: string) {
  await requireAdmin();
  try {
    const patient = await PatientService.getPatientById(id);
    return patient;
  } catch {
    return null;
  }
}

export async function fetchMeasurements(patientId: string) {
  await requireAdmin();
  try {
    const measurements = await PatientService.getMeasurements(patientId);
    return measurements;
  } catch (error) {
    console.error("[ACTION] Error fetching measurements:", error);
    return [];
  }
}


// ==========================================
// MEASUREMENTS CRUD
// ==========================================

export async function addMeasurementAction(patientId: string, measurement: Omit<Measurement, 'id'>, appointmentId?: string) {
  await requireAdmin();
  const newMeasurement: Measurement = {
    ...measurement,
    id: crypto.randomUUID(),
    appointmentId: appointmentId || undefined,
    patientId: patientId, // Added for backend relation if needed by Measurement model implicitly
  };

  const success = await PatientService.addMeasurement(newMeasurement);
  if (success) {
    const apptRef = appointmentId ? ` (Appt: ${appointmentId.substring(0,8)})` : '';
    await PatientService.addTimelineEvent(patientId, `Measurement recorded: ${measurement.weight}kg${apptRef}`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

export async function deleteMeasurementAction(patientId: string, measurementId: string) {
  await requireAdmin();
  const success = await PatientService.deleteMeasurement(measurementId);
  if (success) {
    await PatientService.addTimelineEvent(patientId, `Measurement deleted.`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

// ==========================================
// LAB REPORTS CRUD
// ==========================================

export async function addLabReportAction(patientId: string, report: Omit<LabReport, 'id'>, appointmentId?: string) {
  await requireAdmin();
  const newReport: LabReport = {
    ...report,
    id: crypto.randomUUID(),
    appointmentId: appointmentId || undefined,
  };

  const success = await PatientService.addLabReport(patientId, newReport);
  if (success) {
    const apptRef = appointmentId ? ` (Appt: ${appointmentId.substring(0,8)})` : '';
    await PatientService.addTimelineEvent(patientId, `Lab Report uploaded: ${report.name}${apptRef}`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

export async function deleteLabReportAction(patientId: string, reportId: string) {
  await requireAdmin();
  const success = await PatientService.deleteLabReport(reportId);
  if (success) {
    await PatientService.addTimelineEvent(patientId, `Lab Report deleted.`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

// ==========================================
// DIET PLANS CRUD
// ==========================================

export async function addDietPlanAction(patientId: string, plan: Omit<DietPlan, 'id' | 'createdAt'>, appointmentId?: string) {
  await requireAdmin();
  const newPlan: DietPlan = {
    ...plan,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    appointmentId: appointmentId || undefined,
  };

  const success = await PatientService.addDietPlan(patientId, newPlan);
  if (success) {
    const apptRef = appointmentId ? ` (Appt: ${appointmentId.substring(0,8)})` : '';
    await PatientService.addTimelineEvent(patientId, `Diet Plan "${plan.name}" uploaded${apptRef}`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

export async function updateDietPlanStatusAction(patientId: string, planId: string, status: 'Active' | 'Archived') {
  await requireAdmin();
  const success = await PatientService.updateDietPlanStatus(planId, status);
  if (success) {
    await PatientService.addTimelineEvent(patientId, `Diet Plan status changed to ${status}.`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

export async function deleteDietPlanAction(patientId: string, planId: string) {
  await requireAdmin();
  const success = await PatientService.deleteDietPlan(planId);
  if (success) {
    await PatientService.addTimelineEvent(patientId, `Diet Plan deleted.`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

// ==========================================
// CONSULTATION NOTES CRUD
// ==========================================

export async function addConsultationNoteAction(patientId: string, note: Omit<ConsultationNote, 'id' | 'date'>, appointmentId?: string) {
  await requireAdmin();
  const newNote: ConsultationNote = {
    ...note,
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    appointmentId: appointmentId || undefined,
  };

  const success = await PatientService.addConsultationNote(patientId, newNote);
  if (success) {
    const apptRef = appointmentId ? ` (Appt: ${appointmentId.substring(0,8)})` : '';
    await PatientService.addTimelineEvent(patientId, `Consultation notes saved: ${note.summary}${apptRef}`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

export async function deleteConsultationNoteAction(patientId: string, noteId: string) {
  await requireAdmin();
  const success = await PatientService.deleteConsultationNote(noteId);
  if (success) {
    await PatientService.addTimelineEvent(patientId, `Consultation Note deleted.`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

// ==========================================
// RECOMMENDATIONS & INVOICES
// ==========================================

export async function generateInvoiceAction(
  patientId: string,
  packageSlugOrId: string,
  basePrice: number,
  complexityCharge: number,
  additionalServices: string,
  consultationCredit: number,
  appointmentId?: string
) {
  await requireAdmin();

  // 1. Map slug to actual UUID for recommendations table
  const masterPkg = config.business.packages.find(p => p.slug === packageSlugOrId || p.id === packageSlugOrId);
  const finalPackageId = masterPkg ? masterPkg.id : packageSlugOrId;

  const { DatabaseService } = await import('@/lib/services/DatabaseService');
  const patient = await PatientService.getPatientById(patientId);

  // 2. Check Idempotency: Existing Unpaid Invoice
  const invoices = await DatabaseService.invoices.findByPatient(patientId);
  const recommendations = await DatabaseService.recommendations.findByPatient(patientId);

  const pendingRec = recommendations.find(r => r.packageId === finalPackageId && r.status === 'Pending');

  let rec = pendingRec;
  let inv = null;

  if (rec) {
    inv = invoices.find(i => i.appointmentId === rec?.id && i.status === 'Generated');
  }

  // 3. Create Recommendation & Invoice if missing
  if (!rec) {
    rec = await PatientService.createRecommendation(patientId, finalPackageId, appointmentId);
  }

  if (!inv) {
    inv = await PatientService.generateInvoice(
      patientId,
      basePrice,
      complexityCharge,
      0, // Additional services charge is 0
      consultationCredit,
      appointmentId // Pass actual appointment ID if exists, otherwise undefined. Do not pass rec.id due to FK constraint.
    );
    const servicesText = additionalServices ? ` (Additional Services: ${additionalServices})` : '';
    await PatientService.addTimelineEvent(patientId, `Recommended ${masterPkg?.name || packageSlugOrId} and Generated Invoice for ₹${inv.finalTotal}${servicesText}`);
  } else if (inv.status === 'Paid') {
    // Already Paid
    console.log("Invoice is already paid");
    return true;
  }

  // 4. Create Cashfree Order
  const { PaymentAdapter } = await import('@/lib/services/PaymentAdapter');
  const orderId = inv.invoiceNumber || inv.id; // Use invoiceNumber as Cashfree order_id
  let paymentSessionId = '';

  try {
     // Check if order already exists
     try {
        const existingOrder = await PaymentAdapter.getOrder(orderId);
        paymentSessionId = existingOrder.payment_session_id;
     } catch (err) {
        // Doesn't exist, create it
        const order = await PaymentAdapter.createOrder(
          inv.finalTotal,
          'INR',
          orderId,
          {
            id: patient?.id || 'CUST_DEFAULT',
            phone: patient?.phone || '9999999999',
            email: patient?.email || 'guest@example.com',
            name: patient?.fullName || 'Guest User'
          },
          undefined, // no appointment
          inv.id, // invoiceId
          rec.id // recommendationId
        );
        paymentSessionId = order.payment_session_id;
     }
  } catch (err) {
     console.error('Failed to handle cashfree order', err);
  }

  // 5. Send Email
  if (paymentSessionId && patient) {
    const { GmailService } = await import('@/lib/services/GmailService');
    await GmailService.sendInvoicePaymentLink(patient, inv, masterPkg?.name || packageSlugOrId);
    await PatientService.addTimelineEvent(patientId, `Payment link email sent for Invoice ${inv.invoiceNumber || inv.id}`);
  }

  revalidatePath(`/admin/patients/${patientId}`);
  return true;
}

export async function withdrawRecommendationAction(recId: string, invId?: string) {
  await requireAdmin();
  // 1. Update Rec Status
  await PatientService.updateRecommendationStatus(recId, 'Withdrawn');

  // 2. Update Invoice Status if any
  if (invId) {
    await PatientService.updateInvoiceStatus(invId, 'Cancelled');
  }

  // 3. Add Timeline Event
  // We don't have patientId here directly without fetching, but the service logged to Audit.
  revalidatePath(`/admin/patients`);
  return true;
}
