import LegalPage from "@/components/LegalPage";

export default function CookiePolicy() {
  return (
    <LegalPage title="Cookie Policy">
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      <h2>1. What are Cookies?</h2>
      <p>Cookies are small text files that are placed on your device when you visit our website. They help us provide you with a better experience.</p>
      <h2>2. How We Use Cookies</h2>
      <p>We use essential cookies for the functioning of our Booking Wizard and Admin Portal (such as securely authenticating sessions). We do not use intrusive third-party tracking cookies.</p>
      <h2>3. Managing Cookies</h2>
      <p>You can manage or disable cookies through your browser settings, but please note that some features of our website (like booking an appointment) may not function properly if cookies are disabled.</p>
    </LegalPage>
  );
}
