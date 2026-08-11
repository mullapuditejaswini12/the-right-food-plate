import LegalPage from "@/components/LegalPage";
import { config } from "@/lib/config";

export default function CancellationPolicy() {
  return (
    <LegalPage title="Cancellation Policy">
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      
      <h2>1. Booking Cancellation</h2>
      <p>Once an appointment is booked and payment is made, it cannot be cancelled for a refund due to the time commitment required for personalized online nutrition planning.</p>
      
      <h2>2. Consultation Rescheduling</h2>
      <p>You may request to reschedule the appointment if you notify us at least 24 hours prior to the scheduled time. Rescheduling requests made within 24 hours of the appointment may not be accommodated and could result in forfeiture of the session.</p>
      
      <h2>3. No-Show Policy</h2>
      <p>If you fail to attend the online video consultation without prior notice (a &quot;No-Show&quot;), the appointment will be marked as completed. No refund or free rescheduling will be provided.</p>
      
      <h2>4. Contact Information</h2>
      <p>To request a reschedule, please contact us immediately:</p>
      <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
        <p className="font-bold text-dark">The Right Food Plate</p>
        <p className="text-sm">Practitioner: Dt. M. Tejaswini</p>
        <p className="text-sm mt-2">
          7-73, Satyanarayanapuram Colony,<br />
          Prabhat Nagar Colony,<br />
          Kothapet, Hyderabad,<br />
          Telangana 500060, India
        </p>
        <p className="text-sm mt-2">
          Email: <a href={`mailto:${config.business.businessEmail}`} className="text-primary hover:underline">{config.business.businessEmail}</a><br />
          Phone: <a href={`tel:${config.business.businessPhone}`} className="text-primary hover:underline">{config.business.businessPhone}</a><br />
          Website: <a href="https://therightfoodplate.in" className="text-primary hover:underline">https://therightfoodplate.in</a>
        </p>
      </div>
    </LegalPage>
  );
}
