"use server";

import { revalidatePath } from "next/cache";
import { PatientService } from "@/lib/services/PatientService";
import { Measurement, LabReport, DietPlan, ConsultationNote } from "@/lib/db";
import { requireAdmin } from "./auth";

export async function fetchPatientData(id: string) {
  try {
    await requireAdmin();
    const patient = await PatientService.getPatientById(id);
    return patient;
  } catch {
    return null;
  }
}

export async function fetchMeasurements(patientId: string) {
  try {
    await requireAdmin();
    const measurements = await PatientService.getMeasurements(patientId);
    return measurements;
  } catch (error) {
    console.error("[ACTION] Error fetching measurements:", error);
    return [];
  }
}

export async function updatePatientTagsAction(id: string, tags: string[]) {
  await requireAdmin();
  const success = await PatientService.updatePatient(id, { tags });
  if (success) revalidatePath(`/admin/patients/${id}`);
  return success;
}

export async function updatePatientStatusAction(id: string, status: string) {
  await requireAdmin();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const success = await PatientService.updatePatient(id, { status: status as any });
  if (success) {
    await PatientService.addTimelineEvent(id, `Patient Status changed to ${status}`);
    revalidatePath(`/admin/patients/${id}`);
    revalidatePath("/admin");
  }
  return success;
}

export async function addTimelineEventAction(patientId: string, actionDesc: string) {
  await requireAdmin();
  const success = await PatientService.addTimelineEvent(patientId, actionDesc, "System / Admin");
  if (success) revalidatePath(`/admin/patients/${patientId}`);
  return success;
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
  packageId: string, 
  basePrice: number, 
  complexityCharge: number, 
  additionalServices: number, 
  consultationCredit: number,
  appointmentId?: string
) {
  await requireAdmin();
  // 1. Create the Recommendation
  const rec = await PatientService.createRecommendation(patientId, packageId, appointmentId);
  
  // 2. Generate the Invoice
  const inv = await PatientService.generateInvoice(
    patientId, 
    basePrice, 
    complexityCharge, 
    additionalServices, 
    consultationCredit,
    rec.id
  );
  
  // 3. Add Timeline Event
  await PatientService.addTimelineEvent(patientId, `Recommended ${packageId} and Generated Invoice for ₹${inv.finalTotal}`);
  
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
