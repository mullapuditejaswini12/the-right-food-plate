"use client";

import { useState, useEffect } from "react";
import { Patient, Appointment, Settings, Invoice, Recommendation } from "@/lib/db";
import { fetchDashboardData } from "@/app/actions/booking";
import { generateInvoiceAction, withdrawRecommendationAction } from "@/app/actions/patients";
import { useAdminUI } from "@/components/Admin/UI/AdminUIContext";
import EmptyState from "@/components/Admin/UI/EmptyState";

export default function TabRecommendations({ patient, appointments }: { patient: Patient, appointments: Appointment[] }) {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const { confirmDialog, showToast } = useAdminUI();

  // Form state
  const [selectedPackage, setSelectedPackage] = useState("plan-personalized-diet");
  const [basePrice, setBasePrice] = useState(0);
  const [complexityCharge, setComplexityCharge] = useState(0);
  const [additionalServices, setAdditionalServices] = useState(0);
  
  // Calculate paid consultations
  const paidConsultations = appointments.filter(a => a.paymentStatus === 'Paid' || a.status === 'Consultation Completed' || a.status === 'Completed');
  const consultationCredit = paidConsultations.reduce((acc, appt) => acc + (appt.packagePrice || 0), 0);

  const load = async () => {
    setIsLoading(true);
    const dash = await fetchDashboardData();
    setSettings(dash.settings);
    setInvoices((dash.invoices || []).filter(i => i.patientId === patient.id));
    setRecommendations((dash.recommendations || []).filter(r => r.patientId === patient.id));
    
    setBasePrice(dash.settings?.personalizedPlanBasePrice || 799);
    setComplexityCharge(0); // Default to 0, admin can adjust
    setIsLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patient.id]);

  const finalTotal = Math.max(0, basePrice + complexityCharge + additionalServices - (settings?.consultationCreditEnabled ? consultationCredit : 0));

  const handleGenerate = async () => {
    const confirmed = await confirmDialog({
      title: "Generate Invoice",
      message: "Are you sure you want to generate an invoice for this recommendation?",
      confirmText: "Generate",
    });
    if (confirmed) {
      setIsGenerating(true);
      await generateInvoiceAction(
        patient.id,
        selectedPackage,
        basePrice,
        complexityCharge,
        additionalServices,
        settings?.consultationCreditEnabled ? consultationCredit : 0,
        paidConsultations.length > 0 ? paidConsultations[0].id : undefined
      );
      await load();
      setIsGenerating(false);
      showToast("Invoice Generated Successfully!", "success");
    }
  };

  const handleWithdraw = async (recId: string, invId?: string) => {
    const confirmed = await confirmDialog({
      title: "Withdraw Recommendation",
      message: "Withdraw this recommendation? Any associated Draft/Generated invoice will be cancelled.",
      danger: true,
      confirmText: "Withdraw",
    });
    if (confirmed) {
      await withdrawRecommendationAction(recId, invId);
      await load();
      showToast("Recommendation withdrawn.", "success");
    }
  };

  if (isLoading) return <div className="p-8 text-center text-text-muted">Loading pricing data...</div>;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Recommendation Builder */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
          <h3 className="text-lg font-bold text-dark mb-6 flex items-center gap-2">
            <i className="bi bi-magic text-amber-500"></i> Recommend Plan
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-text-muted mb-1 uppercase tracking-wider">Plan</label>
              <select value={selectedPackage} onChange={e => setSelectedPackage(e.target.value)} className="w-full px-4 py-3 rounded-xl border bg-gray-50 outline-none text-sm font-medium">
                <option value="plan-personalized-diet">Personalized Diet Plan</option>
                <option value="plan-monthly-transformation">Monthly Transformation Program</option>
                <option value="plan-weekly-coaching">Weekly Coaching</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-text-muted mb-1 uppercase tracking-wider">Base Price (₹)</label>
                <input type="number" value={basePrice} onChange={e => setBasePrice(Number(e.target.value))} className="w-full px-4 py-3 rounded-xl border bg-gray-50 outline-none text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted mb-1 uppercase tracking-wider">Complexity Charge (₹)</label>
                <input type="number" value={complexityCharge} onChange={e => setComplexityCharge(Number(e.target.value))} className="w-full px-4 py-3 rounded-xl border bg-gray-50 outline-none text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-text-muted mb-1 uppercase tracking-wider">Additional Services (₹)</label>
              <input type="number" value={additionalServices} onChange={e => setAdditionalServices(Number(e.target.value))} className="w-full px-4 py-3 rounded-xl border bg-gray-50 outline-none text-sm" />
            </div>

            <div className="pt-4 border-t border-gray-100">
              <button 
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full py-4 bg-primary text-white rounded-xl font-bold hover:bg-primary-dark transition-all disabled:opacity-50 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                {isGenerating ? 'Generating...' : 'Generate Invoice'}
              </button>
            </div>
          </div>
        </div>

        {/* Invoice Preview */}
        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-inner">
          <h3 className="text-lg font-bold text-dark mb-6 flex items-center gap-2">
            <i className="bi bi-receipt"></i> Preview Invoice
          </h3>

          <div className="space-y-3 font-mono text-sm">
            <div className="flex justify-between text-text-muted">
              <span>Patient</span>
              <span className="text-dark font-medium">{patient.fullName}</span>
            </div>
            <div className="flex justify-between text-text-muted">
              <span>Recommended Package</span>
              <span className="text-dark font-medium">{selectedPackage}</span>
            </div>
            <div className="border-t border-slate-200 my-3"></div>
            
            <div className="flex justify-between text-text-muted">
              <span>Base Price</span>
              <span className="text-dark">₹{basePrice}</span>
            </div>
            <div className="flex justify-between text-text-muted">
              <span>Clinical Complexity</span>
              <span className="text-dark">₹{complexityCharge}</span>
            </div>
            <div className="flex justify-between text-text-muted">
              <span>Additional Services</span>
              <span className="text-dark">₹{additionalServices}</span>
            </div>
            {settings?.consultationCreditEnabled && (
              <div className="flex justify-between text-emerald-600 font-medium">
                <span>Consultation Credit</span>
                <span>-₹{consultationCredit}</span>
              </div>
            )}
            
            <div className="border-t border-slate-300 border-dashed my-4"></div>
            
            <div className="flex justify-between items-center">
              <span className="font-bold text-dark text-base uppercase">Balance Due</span>
              <span className="text-2xl font-bold text-primary">₹{finalTotal}</span>
            </div>
          </div>
        </div>
      </div>

      {/* History */}
      <div className="mt-8">
        <h3 className="text-lg font-bold text-dark mb-4">Recommendation & Invoice History</h3>
        
        {recommendations.length === 0 ? (
          <EmptyState
            icon="bi-receipt"
            title="No recommendations generated yet"
            description="Use the builder above to recommend a plan and generate an invoice."
            compact
          />
        ) : (
          <div className="space-y-3">
            {recommendations.slice().reverse().map(rec => {
              const inv = invoices.find(i => i.id === rec.appointmentId); // In our quick setup we'll map invoiceId to appointmentId field on recommendation for linkage
              return (
                <div key={rec.id} className="bg-white border border-gray-100 rounded-2xl p-5 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold text-dark mb-1">{rec.packageId}</div>
                    <div className="text-xs text-text-muted">{new Date(rec.recommendedAt).toLocaleString()}</div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      rec.status === 'Accepted' ? 'bg-emerald-100 text-emerald-700' :
                      rec.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {rec.status}
                    </span>
                    
                    {rec.status === 'Pending' && (
                      <button 
                        onClick={() => handleWithdraw(rec.id, inv?.id)}
                        className="text-xs font-bold text-red-500 hover:text-red-700 underline active:scale-[0.95]"
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
