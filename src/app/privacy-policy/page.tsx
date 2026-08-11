import LegalPage from "@/components/LegalPage";
import { config } from "@/lib/config";
import Link from "next/link";

export default function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy Policy">
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      
      <h2>1. Information We Collect</h2>
      <p>We collect personal information such as your name, email address, phone number, and health-related data when you book a consultation or fill out an intake form. We also collect basic usage data to improve our website experience and relevant booking information.</p>
      
      <h2>2. How We Use Your Information</h2>
      <p>Your health and personal data is used strictly to provide personalized nutrition and health consulting services, process your booking, and maintain your records. We do not sell, rent, or trade your personal data to any third parties.</p>
      
      <h2>3. Data Security</h2>
      <p>We implement appropriate electronic and managerial security measures to protect your personal and health information. Your data is stored securely. However, no internet transmission is entirely secure, and we cannot guarantee absolute security.</p>
      
      <h2>4. Third-Party Services</h2>
      <p>We may share necessary information with our trusted third-party service providers (such as communication providers) strictly for the purpose of delivering our services to you.</p>
      
      <h2>5. Cookies</h2>
      <p>Our website uses cookies to enhance your browsing experience, analyze site traffic, and personalize content. Essential cookies are necessary for the website to function, while analytics cookies help us understand how you use our services. By continuing to use our site, you consent to our use of cookies (see our <Link href="/cookie-policy" className="text-primary hover:underline">Cookie Policy</Link> for details, if applicable, or review our <Link href="/terms-and-policies" className="text-primary hover:underline">Terms & Policies</Link>).</p>
      
      <h2>6. Contact Us</h2>
      <p>If you have questions about this privacy policy, please contact us at:</p>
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
