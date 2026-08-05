"use client";

import { useState } from "react";
import { Patient, DietPlan, Appointment } from "@/lib/db";
import { addDietPlanAction, updateDietPlanStatusAction, deleteDietPlanAction } from "@/app/actions/patients";
import { motion, AnimatePresence } from "framer-motion";
import { useAdminUI } from "@/components/Admin/UI/AdminUIContext";
import EmptyState from "@/components/Admin/UI/EmptyState";

export default function TabDietPlans({ patient, appointments = [], onUpdate }: { patient: Patient, appointments?: Appointment[], onUpdate?: () => void }) {
  const [isAdding, setIsAdding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string>("");
  const { confirmDialog, showToast } = useAdminUI();

  const [name, setName] = useState("");
  const [durationWeeks, setDurationWeeks] = useState(4);
  const [status, setStatus] = useState<'Active' | 'Archived'>('Active');
  
  // Consultation Lock: check if selected appointment is editable
  const selectedAppt = appointments.find(a => a.id === selectedAppointmentId);
  const isFutureConsultation = selectedAppt ? new Date(selectedAppt.date) > new Date(new Date().toISOString().split('T')[0]) : false;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    if (isFutureConsultation) return;
    
    setIsSubmitting(true);
    await new Promise(res => setTimeout(res, 800));

    const plan: Omit<DietPlan, 'id' | 'createdAt'> = {
      name,
      durationWeeks,
      status,
      fileUrl: "#", // Simulated
      appointmentId: selectedAppointmentId || undefined,
    };

    await addDietPlanAction(patient.id, plan, selectedAppointmentId || undefined);
    setIsAdding(false);
    setIsSubmitting(false);
    showToast("Diet plan uploaded successfully.", "success");
    if (onUpdate) onUpdate();
    
    // Reset
    setName(""); setDurationWeeks(4); setStatus("Active"); setSelectedAppointmentId("");
  };

  const handleStatusChange = async (planId: string, newStatus: 'Active' | 'Archived') => {
    setUpdatingId(planId);
    await updateDietPlanStatusAction(patient.id, planId, newStatus);
    showToast(`Plan marked as ${newStatus}.`, "success");
    if (onUpdate) onUpdate();
    setUpdatingId(null);
  };

  const handleDelete = async (planId: string) => {
    const confirmed = await confirmDialog({
      title: "Delete Diet Plan",
      message: "Are you sure you want to permanently delete this diet plan?",
      danger: true,
      confirmText: "Delete",
    });
    if (confirmed) {
      setUpdatingId(planId);
      await deleteDietPlanAction(patient.id, planId);
      if (onUpdate) onUpdate();
      setUpdatingId(null);
      showToast("Diet plan deleted.", "success");
    }
  };

  const plans = [...(patient.dietPlans || [])].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const editableAppointments = appointments.filter(a => a.status !== 'Cancelled');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] flex items-center gap-2">
          <i className="bi bi-card-checklist text-primary"></i> Diet Plans
        </h3>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="px-4 py-2 bg-dark text-white rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          <i className={`bi ${isAdding ? 'bi-x-lg' : 'bi-file-earmark-plus'}`}></i> {isAdding ? 'Cancel' : 'Upload Diet Plan'}
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 overflow-hidden"
            onSubmit={handleSubmit}
          >
            {/* Appointment Selector */}
            {editableAppointments.length > 0 && (
              <div className="mb-4">
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Link to Consultation</label>
                <select 
                  value={selectedAppointmentId}
                  onChange={e => setSelectedAppointmentId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-emerald-200 outline-none focus:border-emerald-500 text-sm bg-white"
                >
                  <option value="">-- General Plan (no specific consultation) --</option>
                  {editableAppointments.map(a => (
                    <option key={a.id} value={a.id}>
                      {new Date(a.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} — {a.packageName || 'Consultation'} ({a.status})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Consultation Lock Warning */}
            {isFutureConsultation && (
              <div className="mb-4 p-4 bg-emerald-100/50 border border-emerald-200 rounded-xl flex items-center gap-3">
                <i className="bi bi-lock-fill text-emerald-600 text-lg"></i>
                <div>
                  <div className="font-bold text-emerald-800 text-sm">This consultation has not occurred yet</div>
                  <div className="text-xs text-emerald-700">Diet plans can only be uploaded on or after the consultation date ({selectedAppt?.date}).</div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Plan Name *</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-emerald-200 outline-none focus:border-emerald-500 text-sm" placeholder="e.g. Month 1 Weight Loss Protocol" disabled={isFutureConsultation} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Duration (Weeks) *</label>
                <input type="number" required min="1" max="52" value={durationWeeks} onChange={e => setDurationWeeks(parseInt(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-emerald-200 outline-none focus:border-emerald-500 text-sm" disabled={isFutureConsultation} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Status</label>
                <select value={status} onChange={e => setStatus(e.target.value as 'Active' | 'Archived')} className="w-full px-3 py-2 rounded-xl border border-emerald-200 outline-none focus:border-emerald-500 text-sm bg-white" disabled={isFutureConsultation}>
                  <option value="Active">Active</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
              <div className="sm:col-span-2 lg:col-span-4">
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">File Upload (Simulated)</label>
                <div className={`w-full px-3 py-2 rounded-xl border border-emerald-200 border-dashed ${isFutureConsultation ? 'bg-gray-100' : 'bg-white'} text-text-muted text-sm flex items-center gap-2`}>
                  <i className="bi bi-file-pdf"></i> Select PDF Diet Plan
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <button disabled={isSubmitting || isFutureConsultation} type="submit" className="px-6 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-all disabled:opacity-50 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-emerald-300">
                {isSubmitting ? 'Uploading...' : 'Save Diet Plan'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {plans.length === 0 ? (
        <EmptyState
          icon="bi-card-checklist"
          title="No diet plans uploaded yet."
          description="Click 'Upload Diet Plan' to add a new plan."
          action={{ label: 'Upload Diet Plan', onClick: () => setIsAdding(true) }}
        />
      ) : (
        <div className="space-y-4">
          {plans.map(p => {
            const linkedAppt = p.appointmentId ? appointments.find(a => a.id === p.appointmentId) : null;
            return (
              <div key={p.id} className="bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow rounded-2xl p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between group hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
                
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 ${p.status === 'Active' ? 'bg-emerald-50 text-emerald-500' : 'bg-gray-100 text-gray-400'}`}>
                    <i className="bi bi-file-earmark-text-fill"></i>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-dark text-base leading-tight">{p.name}</h4>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] uppercase font-bold tracking-wider ${p.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                        {p.status}
                      </span>
                    </div>
                    <div className="text-xs text-text-muted flex flex-wrap gap-4 items-center">
                      <span className="flex items-center gap-1"><i className="bi bi-calendar-plus"></i> {new Date(p.createdAt).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><i className="bi bi-clock-history"></i> {p.durationWeeks} Weeks</span>
                      {linkedAppt && (
                        <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md font-medium">
                          Appt: {new Date(linkedAppt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                  {p.status === 'Archived' && (
                    <button 
                      onClick={() => handleStatusChange(p.id, 'Active')}
                      disabled={updatingId === p.id}
                      className="flex-1 sm:flex-none px-4 py-2 bg-gray-50 text-dark hover:bg-gray-100 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.95]"
                    >
                      <i className="bi bi-arrow-counterclockwise"></i> Restore
                    </button>
                  )}
                  {p.status === 'Active' && (
                    <button 
                      onClick={() => handleStatusChange(p.id, 'Archived')}
                      disabled={updatingId === p.id}
                      className="flex-1 sm:flex-none px-4 py-2 bg-gray-50 text-dark hover:bg-gray-100 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.95]"
                    >
                      <i className="bi bi-archive"></i> Archive
                    </button>
                  )}
                  <button className="flex-1 sm:flex-none px-4 py-2 bg-primary/10 text-primary hover:bg-primary/20 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 active:scale-[0.95] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none">
                    <i className="bi bi-download"></i> Download
                  </button>
                  <button 
                    onClick={() => handleDelete(p.id)}
                    disabled={updatingId === p.id}
                    className="flex-1 sm:flex-none px-3 py-2 bg-rose-50 text-rose-500 hover:bg-rose-100 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.95]"
                    title="Delete"
                    aria-label="Delete"
                  >
                    <i className="bi bi-trash3"></i>
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
