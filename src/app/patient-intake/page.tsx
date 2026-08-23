import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import IntakeForm from "@/components/IntakeForm";
import Link from "next/link";
import { BookingService } from "@/lib/services/BookingService";
import { PatientService } from "@/lib/services/PatientService";

export const metadata = {
  title: "Patient Intake Assessment | Dt. Tejaswini",
  description: "Complete your health assessment profile before scheduling a consultation with Clinical Nutritionist M. Tejaswini.",
};

export default async function PatientIntakePage({ searchParams }: { searchParams: Promise<{ token?: string; apptId?: string }> }) {
  const { token, apptId } = await searchParams;
  
  if (!token || !apptId) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center text-center p-4">
        <h1 className="text-2xl font-bold text-dark mb-2">Invalid Assessment Link</h1>
        <p className="text-text-light mb-6">Please use the secure link provided during your booking process.</p>
        <Link href="/" className="px-6 py-2 bg-primary text-white rounded-full font-medium">Return Home</Link>
      </div>
    );
  }

  const appt = await BookingService.getAppointment(apptId);
  
  if (!appt || appt.reservationToken !== token) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center text-center p-4">
        <h1 className="text-2xl font-bold text-dark mb-2">Unauthorized</h1>
        <p className="text-text-light mb-6">This assessment link is invalid or has expired.</p>
        <Link href="/" className="px-6 py-2 bg-primary text-white rounded-full font-medium">Return Home</Link>
      </div>
    );
  }

  // Resolve patient from Supabase (fully migrated)
  const patient = await PatientService.getPatientById(appt.patientId);
  
  // Prefill data for display only — patientId is NOT included.
  // The server action resolves patientId from the appointment via the token.
  const prefillData = patient ? {
    fullName: patient.fullName || "",
    phone: patient.phone || "",
    email: patient.email || "",
    age: patient.age?.toString() || "",
    gender: patient.gender || "",
    city: patient.city || "",
    country: patient.country || "",
    goals: patient.concern ? [patient.concern] : [],
    leadSource: patient.latestLeadSource || patient.firstLeadSource || appt.leadSource || undefined,
  } : undefined;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      
      <main className="flex-grow pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto mb-10 text-center">
          <span className="px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-bold tracking-wide uppercase mb-4 inline-block">
            Health Profile
          </span>
          <h1 className="text-4xl md:text-5xl font-bold font-[var(--font-heading)] text-dark mb-4">
            Patient Intake Assessment
          </h1>
          <p className="text-text-light text-lg max-w-2xl mx-auto">
            Please fill out this comprehensive health assessment. This information allows us to prepare a deeply personalized consultation and nutrition plan tailored to your unique biology and lifestyle.
          </p>
        </div>

        <IntakeForm
          defaultSource="Website Intake"
          prefillData={prefillData}
          reservationToken={token}
          appointmentId={apptId}
        />
      </main>

      <Footer />
    </div>
  );
}

