"use server";

import { revalidatePath } from "next/cache";
import { PatientService } from "@/lib/services/PatientService";
import { MeasurementService } from "@/lib/services/MeasurementService";
import { Measurement, LabReport, DietPlan, ConsultationNote, TimelineEvent, generateId } from "@/lib/db";

export async function fetchPatientData(id: string) {
  try {
    const patient = await PatientService.getPatientById(id);
    return patient;
  } catch {
    return null;
  }
}

export async function fetchMeasurements(patientId: string) {
  try {
    const measurements = await MeasurementService.getMeasurementsForPatient(patientId);
    return measurements;
  } catch (error) {
    console.error("[ACTION] Error fetching measurements:", error);
    return [];
  }
}

export async function updatePatientTagsAction(id: string, tags: string[]) {
  const success = await PatientService.updatePatient(id, { tags });
  if (success) revalidatePath(`/admin/patients/${id}`);
  return success;
}

export async function updatePatientStatusAction(id: string, status: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const success = await PatientService.updatePatient(id, { status: status as any });
  if (success) {
    await addTimelineEventAction(id, `Patient Status changed to ${status}`);
    revalidatePath(`/admin/patients/${id}`);
    revalidatePath("/admin");
  }
  return success;
}

export async function addTimelineEventAction(patientId: string, actionDesc: string) {
  const patient = await PatientService.getPatientById(patientId);
  if (!patient) return false;

  const newEvent: TimelineEvent = {
    action: actionDesc,
    author: "System / Admin",
    timestamp: new Date().toISOString()
  };

  const timeline = [...(patient.timeline || []), newEvent];
  const success = await PatientService.updatePatient(patientId, { timeline });
  if (success) revalidatePath(`/admin/patients/${patientId}`);
  return success;
}

// ==========================================
// MEASUREMENTS CRUD
// ==========================================

export async function addMeasurementAction(patientId: string, measurement: Omit<Measurement, 'id'>, appointmentId?: string) {
  const patient = await PatientService.getPatientById(patientId);
  if (!patient) return false;

  const newMeasurement: Measurement = {
    ...measurement,
    id: generateId('MSR'),
    appointmentId: appointmentId || undefined,
  };

  const measurements = [...(patient.measurements || []), newMeasurement];
  const success = await PatientService.updatePatient(patientId, { measurements });
  if (success) {
    const apptRef = appointmentId ? ` (Appt: ${appointmentId.substring(0,8)})` : '';
    await addTimelineEventAction(patientId, `Measurement recorded: ${measurement.weight}kg${apptRef}`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

export async function deleteMeasurementAction(patientId: string, measurementId: string) {
  const patient = await PatientService.getPatientById(patientId);
  if (!patient || !patient.measurements) return false;

  const measurements = patient.measurements.filter(m => m.id !== measurementId);
  const success = await PatientService.updatePatient(patientId, { measurements });
  if (success) {
    await addTimelineEventAction(patientId, `Measurement deleted.`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

// ==========================================
// LAB REPORTS CRUD
// ==========================================

export async function addLabReportAction(patientId: string, report: Omit<LabReport, 'id'>, appointmentId?: string) {
  const patient = await PatientService.getPatientById(patientId);
  if (!patient) return false;

  const newReport: LabReport = {
    ...report,
    id: generateId('LAB'),
    appointmentId: appointmentId || undefined,
  };

  const labReports = [...(patient.labReports || []), newReport];
  const success = await PatientService.updatePatient(patientId, { labReports });
  if (success) {
    const apptRef = appointmentId ? ` (Appt: ${appointmentId.substring(0,8)})` : '';
    await addTimelineEventAction(patientId, `Lab Report uploaded: ${report.name}${apptRef}`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

export async function deleteLabReportAction(patientId: string, reportId: string) {
  const patient = await PatientService.getPatientById(patientId);
  if (!patient || !patient.labReports) return false;

  const labReports = patient.labReports.filter(l => l.id !== reportId);
  const success = await PatientService.updatePatient(patientId, { labReports });
  if (success) {
    await addTimelineEventAction(patientId, `Lab Report deleted.`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

// ==========================================
// DIET PLANS CRUD
// ==========================================

export async function addDietPlanAction(patientId: string, plan: Omit<DietPlan, 'id' | 'createdAt'>, appointmentId?: string) {
  const patient = await PatientService.getPatientById(patientId);
  if (!patient) return false;

  const newPlan: DietPlan = {
    ...plan,
    id: generateId('PLN'),
    createdAt: new Date().toISOString(),
    appointmentId: appointmentId || undefined,
  };

  const dietPlans = [...(patient.dietPlans || []), newPlan];
  const success = await PatientService.updatePatient(patientId, { dietPlans });
  if (success) {
    const apptRef = appointmentId ? ` (Appt: ${appointmentId.substring(0,8)})` : '';
    await addTimelineEventAction(patientId, `Diet Plan "${plan.name}" uploaded${apptRef}`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

export async function updateDietPlanStatusAction(patientId: string, planId: string, status: 'Active' | 'Archived') {
  const patient = await PatientService.getPatientById(patientId);
  if (!patient || !patient.dietPlans) return false;

  const dietPlans = patient.dietPlans.map(p => p.id === planId ? { ...p, status } : p);
  const success = await PatientService.updatePatient(patientId, { dietPlans });
  if (success) {
    await addTimelineEventAction(patientId, `Diet Plan status changed to ${status}.`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

export async function deleteDietPlanAction(patientId: string, planId: string) {
  const patient = await PatientService.getPatientById(patientId);
  if (!patient || !patient.dietPlans) return false;

  const dietPlans = patient.dietPlans.filter(p => p.id !== planId);
  const success = await PatientService.updatePatient(patientId, { dietPlans });
  if (success) {
    await addTimelineEventAction(patientId, `Diet Plan deleted.`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

// ==========================================
// CONSULTATION NOTES CRUD
// ==========================================

export async function addConsultationNoteAction(patientId: string, note: Omit<ConsultationNote, 'id' | 'date'>, appointmentId?: string) {
  const patient = await PatientService.getPatientById(patientId);
  if (!patient) return false;

  const newNote: ConsultationNote = {
    ...note,
    id: generateId('NOT'),
    date: new Date().toISOString(),
    appointmentId: appointmentId || undefined,
  };

  const consultationNotes = [...(patient.consultationNotes || []), newNote];
  const success = await PatientService.updatePatient(patientId, { consultationNotes });
  if (success) {
    const apptRef = appointmentId ? ` (Appt: ${appointmentId.substring(0,8)})` : '';
    await addTimelineEventAction(patientId, `Consultation notes saved: ${note.summary}${apptRef}`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

export async function deleteConsultationNoteAction(patientId: string, noteId: string) {
  const patient = await PatientService.getPatientById(patientId);
  if (!patient || !patient.consultationNotes) return false;

  const consultationNotes = patient.consultationNotes.filter(n => n.id !== noteId);
  const success = await PatientService.updatePatient(patientId, { consultationNotes });
  if (success) {
    await addTimelineEventAction(patientId, `Consultation Note deleted.`);
    revalidatePath(`/admin/patients/${patientId}`);
  }
  return success;
}

// ==========================================
// RECOMMENDATIONS & INVOICES
// ==========================================
import { RecommendationService } from "@/lib/services/RecommendationService";
import { InvoiceService } from "@/lib/services/InvoiceService";

export async function generateInvoiceAction(
  patientId: string, 
  packageId: string, 
  basePrice: number, 
  complexityCharge: number, 
  additionalServices: number, 
  consultationCredit: number,
  appointmentId?: string
) {
  // 1. Create the Recommendation
  const rec = await RecommendationService.createRecommendation(patientId, packageId, appointmentId);
  
  // 2. Generate the Invoice
  const inv = await InvoiceService.generateInvoice(
    patientId, 
    basePrice, 
    complexityCharge, 
    additionalServices, 
    consultationCredit,
    rec.id // link invoice to recommendation using appointmentId field as ref for now
  );
  
  // 3. Add Timeline Event
  await addTimelineEventAction(patientId, `Recommended ${packageId} and Generated Invoice for ₹${inv.finalTotal}`);
  
  revalidatePath(`/admin/patients/${patientId}`);
  return true;
}

export async function withdrawRecommendationAction(recId: string, invId?: string) {
  // 1. Update Rec Status
  await RecommendationService.updateStatus(recId, 'Withdrawn');
  
  // 2. Update Invoice Status if any
  if (invId) {
    await InvoiceService.updateStatus(invId, 'Cancelled');
  }
  
  // 3. Add Timeline Event
  // We don't have patientId here directly without fetching, but the service logged to Audit. 
  // For Patient Timeline, we could fetch rec. Let's just revalidate for now.
  revalidatePath(`/admin/patients`);
  return true;
}
