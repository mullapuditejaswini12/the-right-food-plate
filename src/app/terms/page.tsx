import LegalPage from "@/components/LegalPage";
import { config } from "@/lib/config";
import Link from "next/link";

export default function TermsOfService() {
  return (
    <LegalPage title="Terms of Service">
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      
      <h2>1. Services Provided</h2>
      <p>We provide online nutrition consultations and digital diet plans. By accessing and using this website, you accept and agree to be bound by these Terms of Service. Our services are advisory and do not substitute for professional medical diagnosis or treatment.</p>
      
      <h2>2. Booking and Consultation</h2>
      <p>All online video consultations must be booked in advance. You agree to provide accurate, current, and complete health information during the intake process to ensure the effectiveness and safety of your personalized diet plan.</p>
      
      <h2>3. User Responsibilities</h2>
      <p>It is your responsibility to inform the dietitian of any pre-existing medical conditions, allergies, or medications. Our nutrition plans are advisory and require your active participation and adherence for optimal results.</p>
      
      <h2>4. Payment Terms</h2>
      <p>All consultation fees must be paid in advance to confirm your booking. Fees are subject to change, but changes will not affect already booked sessions.</p>
      
      <h2>5. Policies</h2>
      <p>Your use of our services is also governed by our other policies. Please review them carefully:</p>
      <ul>
        <li><Link href="/privacy-policy" className="text-primary hover:underline">Privacy Policy</Link></li>
        <li><Link href="/cancellation-policy" className="text-primary hover:underline">Cancellation Policy</Link></li>
        <li><Link href="/refund-policy" className="text-primary hover:underline">Refund Policy</Link></li>
      </ul>
      
      <h2>6. Intellectual Property</h2>
      <p>All content, diet plans, recipes, and resources provided to you remain the intellectual property of the dietitian. They are for your personal use only and may not be distributed or sold.</p>
      
      <h2>7. Limitation of Liability</h2>
      <p>We shall not be held liable for any direct, indirect, or consequential damages resulting from the use or inability to use our services, or from your failure to disclose relevant medical information.</p>
      
      <h2>8. Contact Information</h2>
      <p>If you have any questions about these Terms, please contact us:</p>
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
