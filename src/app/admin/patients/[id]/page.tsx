/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState, use, useCallback } from "react";
import { fetchPatientData, fetchMeasurements } from "@/app/actions/patients";
import { Patient, Appointment, Recommendation, Measurement } from "@/lib/db";
import { mapLeadSource } from "@/lib/leadSources";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { fetchDashboardData } from "@/app/actions/booking";
import { config } from "@/lib/config";
import { PatientProfileSkeleton } from "@/components/Admin/UI/Skeletons";
import TabIntake from "@/components/Admin/PatientTabs/TabIntake";
import TabMeasurements from "@/components/Admin/PatientTabs/TabMeasurements";
import TabLabReports from "@/components/Admin/PatientTabs/TabLabReports";
import TabDietPlans from "@/components/Admin/PatientTabs/TabDietPlans";
import TabNotes from "@/components/Admin/PatientTabs/TabNotes";
import TabAppointments from "@/components/Admin/PatientTabs/TabAppointments";
import TabPayments from "@/components/Admin/PatientTabs/TabPayments";
import TabTimeline from "@/components/Admin/PatientTabs/TabTimeline";
import TabRecommendations from "@/components/Admin/PatientTabs/TabRecommendations";

type Tab = "Overview" | "Intake" | "Measurements" | "Lab Reports" | "Diet Plans" | "Notes" | "Appointments" | "Payments" | "Timeline" | "Recommendations";

const formatHeight = (h: number | string | undefined | null) => {
  if (h === null || h === undefined || h === '') return '-';
  const num = typeof h === 'string' ? parseFloat(h) : h;
  if (isNaN(num)) return h;
  return `${parseFloat(num.toFixed(2))} cm`;
};

export default function PatientProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [invoices, setInvoices] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [payments, setPayments] = useState<any[]>([]);
  const [latestMeasurement, setLatestMeasurement] = useState<Measurement | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("Overview");

  const load = useCallback(async () => {
    const [patientData, dashboardData] = await Promise.all([
      fetchPatientData(resolvedParams.id),
      fetchDashboardData() // To get appointments for this patient
    ]);
    setPatient(patientData || null);
    if (dashboardData.appointments) {
      setAppointments(dashboardData.appointments.filter(a => a.patientId === resolvedParams.id));
    }
    if (dashboardData.recommendations) {
      setRecommendations(dashboardData.recommendations.filter(r => r.patientId === resolvedParams.id).sort((a, b) => new Date(b.recommendedAt || '').getTime() - new Date(a.recommendedAt || '').getTime()));
    }
    if (dashboardData.invoices) {
      setInvoices(dashboardData.invoices.filter(i => i.patientId === resolvedParams.id));
    }
    if (dashboardData.payments) {
      setPayments(dashboardData.payments.filter(p => p.patient_id === resolvedParams.id));
    }

    // Check if db.measurements exists and grab latest
    const measurements = await fetchMeasurements(resolvedParams.id);
    if (measurements && measurements.length > 0) {
      setLatestMeasurement(measurements[0]);
    }

    setIsLoading(false);
  }, [resolvedParams.id]);

  useEffect(() => {

    load();

    const handleFocus = () => load();
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [load]);

  if (isLoading) {
    return <PatientProfileSkeleton />;
  }

  if (!patient) {
    return (
      <div className="flex flex-col h-[80vh] items-center justify-center space-y-4">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
          <i className="bi bi-person-x text-4xl text-gray-400"></i>
        </div>
        <h2 className="text-2xl font-bold text-dark font-[var(--font-heading)]">Patient Not Found</h2>
        <p className="text-text-muted">The requested patient record could not be found or has been deleted.</p>
        <Link href="/admin/patients" className="px-6 py-3 bg-dark text-white rounded-xl hover:bg-primary transition-colors">
          Return to Patient List
        </Link>
      </div>
    );
  }

  const tabs: { id: Tab, icon: string }[] = [
    { id: "Overview", icon: "bi-grid" },
    { id: "Intake", icon: "bi-clipboard-pulse" },
    { id: "Measurements", icon: "bi-rulers" },
    { id: "Lab Reports", icon: "bi-file-earmark-medical" },
    { id: "Diet Plans", icon: "bi-card-checklist" },
    { id: "Notes", icon: "bi-journal-medical" },
    { id: "Appointments", icon: "bi-calendar-check" },
    { id: "Payments", icon: "bi-credit-card" },
    { id: "Recommendations", icon: "bi-star-fill text-amber-500" },
    { id: "Timeline", icon: "bi-clock-history" }
  ];

  return (
    <div className="h-full flex flex-col gap-6">

      {/* Header Breadcrumbs & Quick Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-3xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/admin/patients" className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-text-muted hover:bg-primary/10 hover:text-primary transition-colors active:scale-[0.95]" aria-label="Back to patients">
            <i className="bi bi-arrow-left"></i>
          </Link>
          <div>
            <div className="text-xs text-text-muted font-medium mb-0.5">Patient Record</div>
            <h1 className="text-xl font-bold text-dark font-[var(--font-heading)] leading-none">{patient.fullName}</h1>
          </div>
        </div>

        <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 custom-scrollbar">
          <button
            onClick={() => setActiveTab("Recommendations")}
            className="px-4 py-2 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-2 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <i className="bi bi-star"></i> Recommend Plan
          </button>
          <button className="px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-2 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-emerald-300">
            <i className="bi bi-calendar-plus"></i> Book Slot
          </button>
          <button className="px-4 py-2 bg-gray-50 text-dark hover:bg-gray-100 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-2 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-gray-300">
            <i className="bi bi-whatsapp text-green-500"></i> Message
          </button>
          <button className="px-4 py-2 bg-gray-50 text-dark hover:bg-gray-100 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-2 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-gray-300">
            <i className="bi bi-download"></i> Export Profile
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1">

        {/* LEFT SUMMARY PANEL */}
        <div className="w-full lg:w-80 shrink-0 flex flex-col gap-6">
          <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm p-6 overflow-hidden relative hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
            <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-br from-primary/20 to-primary/5"></div>

            <div className="relative flex flex-col items-center mt-6 text-center">
              <div className="w-24 h-24 rounded-full bg-white border-4 border-white shadow-md flex items-center justify-center text-primary text-3xl font-bold relative z-10">
                {patient.fullName.charAt(0)}
                <div className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-white ${patient.status === 'Lead' ? 'bg-amber-400' : 'bg-emerald-400'}`}></div>
              </div>

              <h2 className="text-xl font-bold text-dark font-[var(--font-heading)] mt-4">{patient.fullName}</h2>
              <div className="text-sm font-mono text-text-muted mt-1">{patient.id}</div>

              {(() => {
                // Determine the active plan
                // Prefer 'Accepted' status over 'Pending'
                const acceptedRec = recommendations.find(r => r.status === 'Accepted');
                const pendingRec = recommendations.find(r => r.status === 'Pending');
                const activeRec = acceptedRec || pendingRec;

                if (activeRec) {
                  const isAccepted = activeRec.status === 'Accepted';
                  // Find related invoice and payment
                  const relatedInvoice = invoices.find(i => i.recommendation_id === activeRec.id);
                  const relatedPayment = relatedInvoice ? payments.find(p => p.gateway_order_id && p.gateway_order_id.startsWith(relatedInvoice.id)) : null;
                  let packageName = activeRec.packageId;
                  const masterPkg = config.business.packages.find(p => p.id === activeRec.packageId);
                  if (masterPkg) {
                    packageName = masterPkg.name;
                  } else {
                    console.warn(`[PatientOverview] Missing package for ID: ${activeRec.packageId}`);
                    packageName = 'Plan unavailable';
                  }

                  return (
                    <div className={`mt-4 p-4 ${isAccepted ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'} border rounded-xl w-full text-left shadow-sm`}>
                      <div className={`text-[10px] uppercase font-bold ${isAccepted ? 'text-emerald-800' : 'text-amber-800'} tracking-wider mb-2`}>
                        {isAccepted ? 'Current Plan' : 'Recommended Plan'}
                      </div>
                      <div className={`text-sm font-bold ${isAccepted ? 'text-emerald-900' : 'text-amber-900'} mb-3`}>
                        {packageName}
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-500 font-medium">Payment Status</span>
                          <span className={`font-semibold px-2 py-0.5 rounded ${isAccepted ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                            {relatedPayment?.payment_status || (isAccepted ? 'Paid' : 'Pending')}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-500 font-medium">Invoice Status</span>
                          <span className={`font-semibold px-2 py-0.5 rounded ${isAccepted ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                            {relatedInvoice?.status || (isAccepted ? 'Paid' : 'Pending')}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-500 font-medium">Recommendation</span>
                          <span className={`font-semibold px-2 py-0.5 rounded ${isAccepted ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                            {activeRec.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              })()}

              <div className="flex flex-wrap justify-center gap-1.5 mt-4">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${patient.status === 'Lead' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                  {patient.status || 'Lead'}
                </span>
                {patient.tags?.map(tag => (
                  <span key={tag} className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-bold uppercase tracking-wider">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-100 mt-6 pt-6 space-y-4">
              <div className="flex items-start gap-3">
                <i className="bi bi-telephone text-primary mt-0.5"></i>
                <div>
                  <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider">Phone</div>
                  <div className="text-sm font-medium text-dark">{patient.phone}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <i className="bi bi-envelope text-primary mt-0.5"></i>
                <div>
                  <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider">Email</div>
                  <div className="text-sm font-medium text-dark truncate max-w-[200px]" title={patient.email}>{patient.email}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <i className="bi bi-person-vcard text-primary mt-0.5"></i>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 w-full">
                  <div>
                    <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider">Age</div>
                    <div className="text-sm font-medium text-dark">{patient.age || '-'} yrs</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider">Gender</div>
                    <div className="text-sm font-medium text-dark">{patient.gender || '-'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider">Height</div>
                    <div className="text-sm font-medium text-dark">{formatHeight(latestMeasurement?.height ?? patient.height)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider">Weight</div>
                    <div className="text-sm font-medium text-dark">{latestMeasurement?.weight ? `${latestMeasurement.weight} kg` : (patient.weight || '-')}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider">BMI</div>
                    <div className="text-sm font-medium text-dark">{latestMeasurement?.bmi || '-'}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 mt-6 pt-6 space-y-4">
              <div>
                <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider mb-1">Primary Concern</div>
                <div className="text-sm font-medium text-dark bg-gray-50 p-3 rounded-xl border border-gray-100">{patient.concern || (patient.goals?.length ? patient.goals.join(', ') : null) || patient.medicalCondition || 'Not specified'}</div>
              </div>

              <div>
                <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider mb-1">Registration Source</div>
                <div className="text-sm font-medium text-dark flex items-center gap-2 mt-1">
                  <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 w-fit">
                    <i className="bi bi-diagram-3"></i> {mapLeadSource(patient.leadSource)}
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT MAIN CONTENT (TABS) */}
        <div className="flex-1 flex flex-col gap-6">
          {/* Tabs Navigation */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-2 overflow-x-auto custom-scrollbar">
            <div className="flex min-w-max">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold transition-all ${activeTab === tab.id ? 'bg-primary text-white shadow-md' : 'text-text-muted hover:bg-gray-50 hover:text-dark'}`}
                >
                  <i className={`bi ${tab.icon}`}></i> {tab.id}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content Area */}
          <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm p-6 sm:p-8 flex-1 min-h-[500px] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="h-full"
              >
                {/* OVERVIEW TAB */}
                {activeTab === "Overview" && (
                  <div className="space-y-8">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-blue-50 border border-blue-100 p-5 rounded-2xl flex items-center gap-4">
                        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-blue-500 text-xl shadow-sm"><i className="bi bi-calendar2-check"></i></div>
                        <div>
                          <div className="text-xs text-blue-800 font-bold uppercase tracking-wider">Appointments</div>
                          <div className="text-2xl font-bold text-dark">{appointments.length}</div>
                        </div>
                      </div>
                      <div className="bg-amber-50 border border-amber-100 p-5 rounded-2xl flex items-center gap-4">
                        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-amber-500 text-xl shadow-sm"><i className="bi bi-journal-medical"></i></div>
                        <div>
                          <div className="text-xs text-amber-800 font-bold uppercase tracking-wider">Lab Reports</div>
                          <div className="text-2xl font-bold text-dark">{patient.labReports?.length || 0}</div>
                        </div>
                      </div>
                      <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl flex items-center gap-4">
                        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-emerald-500 text-xl shadow-sm"><i className="bi bi-card-checklist"></i></div>
                        <div>
                          <div className="text-xs text-emerald-800 font-bold uppercase tracking-wider">Diet Plans</div>
                          <div className="text-2xl font-bold text-dark">{patient.dietPlans?.length || 0}</div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <div>
                        <h3 className="text-lg font-bold text-dark font-[var(--font-heading)] mb-4 flex items-center gap-2">
                          <i className="bi bi-bullseye text-primary"></i> Patient Goals
                        </h3>
                        <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 h-40">
                          {patient.goals && patient.goals.length > 0 ? (
                            <ul className="space-y-3">
                              {patient.goals.map((g, i) => (
                                <li key={i} className="flex items-start gap-3 text-sm font-medium text-dark">
                                  <i className="bi bi-check-circle-fill text-emerald-500 mt-0.5"></i> {g}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <div className="flex h-full items-center justify-center text-text-muted text-sm italic">
                              No specific goals recorded.
                            </div>
                          )}
                        </div>
                      </div>

                      <div>
                        <h3 className="text-lg font-bold text-dark font-[var(--font-heading)] mb-4 flex items-center gap-2">
                          <i className="bi bi-clock-history text-primary"></i> Recent Appointments
                        </h3>
                        <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 h-40 overflow-y-auto">
                           {appointments.length > 0 ? (
                             <div className="space-y-3">
                               {appointments.slice().sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0,3).map(a => (
                                 <div key={a.id} className="flex justify-between items-center p-3 bg-white rounded-xl shadow-sm border border-gray-100">
                                   <div>
                                     <div className="text-xs font-bold text-primary">{new Date(a.date).toLocaleDateString()}</div>
                                     <div className="text-sm font-semibold text-dark">{a.packageName || 'Consultation'}</div>
                                   </div>
                                   <div className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-md ${a.status === 'Completed' ? 'bg-gray-100 text-gray-500' : 'bg-emerald-100 text-emerald-700'}`}>
                                     {a.status}
                                   </div>
                                 </div>
                               ))}
                             </div>
                           ) : (
                             <div className="flex h-full items-center justify-center text-text-muted text-sm italic">
                               No appointment history.
                             </div>
                           )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "Intake" && <TabIntake patient={patient} onUpdate={load} />}
                {activeTab === "Measurements" && <TabMeasurements patient={patient} appointments={appointments} onUpdate={load} />}
                {activeTab === "Lab Reports" && <TabLabReports patient={patient} appointments={appointments} onUpdate={load} />}
                {activeTab === "Diet Plans" && <TabDietPlans patient={patient} appointments={appointments} onUpdate={load} />}
                {activeTab === "Notes" && <TabNotes patient={patient} appointments={appointments} onUpdate={load} />}
                {activeTab === "Appointments" && <TabAppointments appointments={appointments} onUpdate={load} />}
                {activeTab === "Payments" && <TabPayments patient={patient} appointments={appointments} onUpdate={load} />}
                {activeTab === "Recommendations" && <TabRecommendations patient={patient} appointments={appointments} />}
                {activeTab === "Timeline" && <TabTimeline patient={patient} appointments={appointments} onUpdate={load} />}

              </motion.div>
            </AnimatePresence>
          </div>
        </div>

      </div>
    </div>
  );
}
