import LegalPage from "@/components/LegalPage";
import { config } from "@/lib/config";
import Link from "next/link";

export default function RefundPolicy() {
  return (
    <LegalPage title="Refund Policy">
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      
      <h2>1. Consultation Fees</h2>
      <p>Due to the personalized nature of our digital diet plans and online consultations, all fees paid are generally non-refundable once the consultation has taken place or the diet plan has been delivered. We encourage you to also review our <Link href="/cancellation-policy" className="text-primary hover:underline">Cancellation Policy</Link>.</p>
      
      <h2>2. Exceptions</h2>
      <p>Refunds will only be considered under exceptional circumstances, such as if a consultation cannot take place due to technical failures on our end and we are unable to reschedule.</p>
      
      <h2>3. Refund Processing</h2>
      <p>Approved refunds (granted only in exceptional circumstances) will be processed back to the original payment method within 5-7 business days.</p>
      
      <h2>4. Contact Information</h2>
      <p>For refund inquiries, please contact us at:</p>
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
