import LegalPage from "@/components/LegalPage";
import { config } from "@/lib/config";
import Link from "next/link";

export const metadata = {
  title: "Consultation Policy | The Right Food Plate",
  description: "Consultation rescheduling and cancellation policy for The Right Food Plate.",
};

export default function CancellationPolicy() {
  return (
    <LegalPage title="Consultation Policy">
      <p>Last updated: October 2026</p>
      
      <h2>1. Enquiries</h2>
      <p>You can reach us by submitting an enquiry through our website form or by messaging us directly on WhatsApp. We aim to respond to all enquiries within 24 hours during business hours.</p>
      
      <h2>2. Consultation Rescheduling</h2>
      <p>If you need to reschedule a confirmed consultation, please notify us at least 24 hours in advance via WhatsApp or phone. Rescheduling requests made within 24 hours of the consultation may not always be accommodated.</p>
      
      <h2>3. Consultation Fees</h2>
      <p>Consultation fees and package details are displayed on our website for informational purposes. Specific pricing and payment arrangements will be discussed when your consultation is confirmed.</p>
      
      <h2>4. Contact Information</h2>
      <p>To reschedule or for any questions, please contact us:</p>
      <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
        <p className="font-bold text-dark">The Right Food Plate</p>
        <p className="text-sm">Practitioner: {config.business.dietitianName}</p>
        <p className="text-sm mt-2">
          {config.business.address}
        </p>
        <p className="text-sm mt-2">
          Email: <a href={`mailto:${config.business.businessEmail}`} className="text-primary hover:underline">{config.business.businessEmail}</a><br />
          Phone: <a href={`tel:${config.business.businessPhone.replace(/[^\d+]/g, '')}`} className="text-primary hover:underline">{config.business.businessPhone}</a><br />
          Website: <a href="https://therightfoodplate.in" className="text-primary hover:underline">https://therightfoodplate.in</a>
        </p>
      </div>
      
      <p className="mt-6 text-sm text-text-muted">
        For our complete terms, please see our <Link href="/terms-and-policies" className="text-primary hover:underline">Terms & Policies</Link> page.
      </p>
    </LegalPage>
  );
}
