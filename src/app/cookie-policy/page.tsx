import LegalPage from "@/components/LegalPage";

export const metadata = {
  title: "Cookie Policy | The Right Food Plate",
  description: "Cookie policy for The Right Food Plate nutrition consultation website.",
};

export default function CookiePolicy() {
  return (
    <LegalPage title="Cookie Policy">
      <p>Last updated: October 2026</p>
      <h2>1. What are Cookies?</h2>
      <p>Cookies are small text files that are placed on your device when you visit our website. They help us provide you with a better experience.</p>
      <h2>2. How We Use Cookies</h2>
      <p>We use only essential cookies that are necessary for the website to function correctly. These may include cookies set by our hosting provider (Vercel) for security and performance purposes. We do not use advertising, marketing, or third-party tracking cookies.</p>
      <h2>3. Managing Cookies</h2>
      <p>You can manage or disable cookies through your browser settings. Since we only use essential cookies, disabling them may affect basic website functionality but will not prevent you from viewing content or contacting us via WhatsApp.</p>
    </LegalPage>
  );
}
