import LegalPage from "@/components/LegalPage";
import { config } from "@/lib/config";
import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | The Right Food Plate",
  description: "Privacy policy for The Right Food Plate nutrition consultation website.",
};

export default function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy Policy">
      <p>Last updated: October 2026</p>
      
      <h2>1. Information We Collect</h2>
      <p>When you submit an enquiry through our website or contact us via WhatsApp, we may collect the following information:</p>
      <ul>
        <li><strong>Name</strong> — to address you personally.</li>
        <li><strong>Phone number</strong> — to respond to your enquiry.</li>
        <li><strong>Email address</strong> (optional) — if you choose to provide it, for email communication.</li>
        <li><strong>Enquiry category and message</strong> — to understand your nutrition needs.</li>
      </ul>
      <p>We also collect standard website usage data (e.g. pages visited, browser type) through essential cookies to improve our website experience. We do not use intrusive third-party tracking cookies.</p>
      
      <h2>2. How We Use Your Information</h2>
      <p>Your personal information is used solely to:</p>
      <ul>
        <li>Respond to your enquiry.</li>
        <li>Discuss nutrition consultation options with you.</li>
        <li>Provide you with the services you request.</li>
      </ul>
      <p>We do not sell, rent, or trade your personal data to any third parties.</p>
      
      <h2>3. How Enquiries Are Processed</h2>
      <p>When you submit an enquiry through the website form:</p>
      <ul>
        <li>Your enquiry details are sent via email to {config.business.dietitianName} through a secure third-party email delivery service (currently Resend).</li>
        <li>If you choose &ldquo;Send via WhatsApp&rdquo;, your enquiry is sent directly through WhatsApp and processed by WhatsApp (Meta Platforms, Inc.) according to their privacy policy.</li>
      </ul>
      <p>We do not store enquiry data in a database. Enquiry details exist only in the email delivery to the dietitian and in any WhatsApp messages you send.</p>
      
      <h2>4. Data Security</h2>
      <p>We implement appropriate security measures including HTTPS encryption, security headers, and server-side input validation to protect your information during transmission. However, no internet transmission is entirely secure, and we cannot guarantee absolute security.</p>
      
      <h2>5. Third-Party Services</h2>
      <p>We use the following third-party services:</p>
      <ul>
        <li><strong>Resend</strong> — for email delivery of enquiry form submissions.</li>
        <li><strong>Vercel</strong> — for website hosting.</li>
        <li><strong>WhatsApp (Meta)</strong> — for direct messaging communication.</li>
      </ul>
      <p>Each service has its own privacy policy governing how they handle data.</p>
      
      <h2>6. Cookies</h2>
      <p>Our website uses only essential cookies necessary for the website to function correctly. We do not use analytics or marketing cookies. See our <Link href="/cookie-policy" className="text-primary hover:underline">Cookie Policy</Link> for details.</p>
      
      <h2>7. Your Rights</h2>
      <p>You may contact us at any time to request information about the personal data we hold about you, or to request its deletion. Since we do not maintain a database of enquiries, personal data retention is limited to email and WhatsApp message history.</p>
      
      <h2>8. Contact Us</h2>
      <p>If you have questions about this privacy policy, please contact us at:</p>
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
    </LegalPage>
  );
}
