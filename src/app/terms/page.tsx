import LegalPage from "@/components/LegalPage";

export default function TermsOfService() {
  return (
    <LegalPage title="Terms of Service">
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      <h2>1. Services Provided</h2>
      <p>We provide online nutrition consultations and digital diet plans. Our services are advisory and do not substitute for professional medical diagnosis or treatment.</p>
      <h2>2. User Responsibilities</h2>
      <p>You agree to provide accurate health information to ensure your safety and the effectiveness of the customized diet plans.</p>
      <h2>3. Payment Terms</h2>
      <p>All consultation fees must be paid in advance. Fees are subject to change, but changes will not affect already booked sessions.</p>
      <h2>4. Limitation of Liability</h2>
      <p>We shall not be held liable for any direct, indirect, or consequential damages resulting from the use or inability to use our services.</p>
    </LegalPage>
  );
}
