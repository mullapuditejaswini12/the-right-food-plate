import LegalPage from "@/components/LegalPage";

export default function RefundPolicy() {
  return (
    <LegalPage title="Refund Policy">
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      <h2>1. Consultation Fees</h2>
      <p>Due to the personalized nature of our digital diet plans and online consultations, all fees paid are generally non-refundable once the consultation has taken place or the diet plan has been delivered.</p>
      <h2>2. Exceptions</h2>
      <p>Refunds will only be considered under exceptional circumstances, such as if we are unable to provide the service due to technical issues on our end.</p>
      <h2>3. Refund Processing</h2>
      <p>Approved refunds will be processed back to the original payment method within 5-7 business days.</p>
    </LegalPage>
  );
}
