import LegalPage from "@/components/LegalPage";
import { config } from "@/lib/config";

export default function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy Policy">
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      <h2>1. Information We Collect</h2>
      <p>We collect personal information such as your name, email address, phone number, and health-related data when you book a consultation or fill out an intake form.</p>
      <h2>2. How We Use Your Information</h2>
      <p>Your data is used strictly to provide personalized nutrition and health consulting services. We do not sell your personal data to third parties.</p>
      <h2>3. Data Security</h2>
      <p>We implement appropriate security measures to protect your personal and health information. However, no electronic transmission is entirely secure.</p>
      <h2>4. Contact Us</h2>
      <p>If you have questions about this privacy policy, please contact us at <a href={`mailto:${config.business.businessEmail}`} className="text-primary hover:underline">{config.business.businessEmail}</a>.</p>
    </LegalPage>
  );
}
