import LegalPage from "@/components/LegalPage";

export default function CancellationPolicy() {
  return (
    <LegalPage title="Cancellation Policy">
      <p>Last updated: {new Date().toLocaleDateString()}</p>
        <h2 className="text-xl font-bold text-dark mt-8 mb-4 font-[var(--font-heading)]">1. Cancellation by the Patient</h2>
        <p className="mb-4">Once an appointment is booked and payment is made, it cannot be cancelled for a refund. However, you may request to reschedule the appointment if you notify us at least 24 hours prior to the scheduled time. If you fail to attend the consultation without prior notice (a &quot;No-Show&quot;), the appointment will be marked as completed, and no refund or free rescheduling will be provided.</p>
    </LegalPage>
  );
}
