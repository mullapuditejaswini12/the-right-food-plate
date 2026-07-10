import LegalPage from "@/components/LegalPage";

export default function Disclaimer() {
  return (
    <LegalPage title="Medical Disclaimer">
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      <h2>Not Medical Advice</h2>
      <p>The information provided through our online consultations and diet plans is for educational and informational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment.</p>
      <h2>Consult Your Physician</h2>
      <p>Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition. Never disregard professional medical advice or delay in seeking it because of something you have read or heard during our consultations.</p>
      <h2>Results May Vary</h2>
      <p>Individual results may vary depending on strict adherence to the provided diet plans and other lifestyle factors.</p>
    </LegalPage>
  );
}
