"use client";

import { useState } from "react";
import { Patient, LabReport, Appointment } from "@/lib/db";
import { addLabReportAction, deleteLabReportAction } from "@/app/actions/patients";
import { motion, AnimatePresence } from "framer-motion";
import { useAdminUI } from "@/components/Admin/UI/AdminUIContext";
import EmptyState from "@/components/Admin/UI/EmptyState";

export default function TabLabReports({ patient, appointments = [], onUpdate }: { patient: Patient, appointments?: Appointment[], onUpdate?: () => void }) {
  const [isAdding, setIsAdding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string>("");
  const { confirmDialog, showToast } = useAdminUI();

  const [name, setName] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [doctor, setDoctor] = useState("");
  const [notes, setNotes] = useState("");
  
  // Consultation Lock: check if selected appointment is editable
  const selectedAppt = appointments.find(a => a.id === selectedAppointmentId);
  const isFutureConsultation = selectedAppt ? new Date(selectedAppt.date) > new Date(new Date().toISOString().split('T')[0]) : false;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !date) return;
    if (isFutureConsultation) return;
    
    setIsSubmitting(true);
    
    // Simulate upload delay
    await new Promise(res => setTimeout(res, 800));

    const report: Omit<LabReport, 'id'> = {
      name,
      date,
      doctor: doctor || undefined,
      notes: notes || undefined,
      fileUrl: "#", // Simulated
      appointmentId: selectedAppointmentId || undefined,
      uploadedBy: "Admin", // Would normally come from auth context
    };

    await addLabReportAction(patient.id, report, selectedAppointmentId || undefined);
    setIsAdding(false);
    setIsSubmitting(false);
    showToast("Lab report uploaded successfully.", "success");
    if (onUpdate) onUpdate();
    
    // Reset
    setName(""); setDoctor(""); setNotes(""); setSelectedAppointmentId("");
  };

  const handleDelete = async (reportId: string) => {
    const confirmed = await confirmDialog({
      title: "Delete Lab Report",
      message: "Are you sure you want to delete this lab report?",
      danger: true,
      confirmText: "Delete",
    });
    if (confirmed) {
      setDeletingId(reportId);
      await deleteLabReportAction(patient.id, reportId);
      if (onUpdate) onUpdate();
      setDeletingId(null);
      showToast("Lab report deleted.", "success");
    }
  };

  const reports = [...(patient.labReports || [])].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const editableAppointments = appointments.filter(a => a.status !== 'Cancelled');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] flex items-center gap-2">
          <i className="bi bi-file-earmark-medical text-primary"></i> Lab Reports
        </h3>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="px-4 py-2 bg-dark text-white rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          <i className={`bi ${isAdding ? 'bi-x-lg' : 'bi-upload'}`}></i> {isAdding ? 'Cancel' : 'Upload Report'}
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-amber-50 p-6 rounded-2xl border border-amber-100 overflow-hidden"
            onSubmit={handleSubmit}
          >
            {/* Appointment Selector */}
            {editableAppointments.length > 0 && (
              <div className="mb-4">
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Link to Consultation</label>
                <select 
                  value={selectedAppointmentId}
                  onChange={e => setSelectedAppointmentId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-amber-200 outline-none focus:border-amber-500 text-sm bg-white"
                >
                  <option value="">-- General Report (no specific consultation) --</option>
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
              <div className="mb-4 p-4 bg-orange-100 border border-orange-200 rounded-xl flex items-center gap-3">
                <i className="bi bi-lock-fill text-orange-600 text-lg"></i>
                <div>
                  <div className="font-bold text-orange-800 text-sm">This consultation has not occurred yet</div>
                  <div className="text-xs text-orange-700">Lab reports can only be uploaded on or after the consultation date ({selectedAppt?.date}).</div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Report Name *</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-amber-200 outline-none focus:border-amber-500 text-sm" placeholder="e.g. Complete Blood Count (CBC)" disabled={isFutureConsultation} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Test Date *</label>
                <input type="date" required value={date} onChange={e => setDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-amber-200 outline-none focus:border-amber-500 text-sm" disabled={isFutureConsultation} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Referred By (Doctor)</label>
                <input type="text" value={doctor} onChange={e => setDoctor(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-amber-200 outline-none focus:border-amber-500 text-sm" placeholder="e.g. Dr. Smith" disabled={isFutureConsultation} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">File Upload (Simulated)</label>
                <div className={`w-full px-3 py-2 rounded-xl border border-amber-200 border-dashed ${isFutureConsultation ? 'bg-gray-100' : 'bg-white'} text-text-muted text-sm flex items-center gap-2`}>
                  <i className="bi bi-file-pdf"></i> Select PDF or Image
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Notes</label>
                <textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-amber-200 outline-none focus:border-amber-500 text-sm resize-none" placeholder="Any additional context..." disabled={isFutureConsultation} />
              </div>
            </div>
            <div className="flex justify-end">
              <button disabled={isSubmitting || isFutureConsultation} type="submit" className="px-6 py-2 bg-amber-600 text-white rounded-xl text-sm font-semibold hover:bg-amber-700 transition-all disabled:opacity-50 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-amber-300">
                {isSubmitting ? 'Uploading...' : 'Save Report'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {reports.length === 0 ? (
        <EmptyState
          icon="bi-file-earmark-medical"
          title="No lab reports uploaded yet."
          description="Click 'Upload Report' to add a new lab report."
          action={{ label: 'Upload Report', onClick: () => setIsAdding(true) }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map(r => {
            const linkedAppt = r.appointmentId ? appointments.find(a => a.id === r.appointmentId) : null;
            return (
              <div key={r.id} className="bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow rounded-2xl p-5 flex flex-col h-full group hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
                <div className="flex justify-between items-start mb-3">
                  <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center text-xl">
                    <i className="bi bi-file-pdf-fill"></i>
                  </div>
                  <div className="flex gap-2">
                    <button className="text-gray-400 hover:text-dark transition-colors active:scale-[0.95] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none" title="Download" aria-label="Download"><i className="bi bi-download"></i></button>
                    <button 
                      onClick={() => handleDelete(r.id)}
                      disabled={deletingId === r.id}
                      className="text-gray-400 hover:text-rose-500 transition-colors disabled:opacity-50 active:scale-[0.95]" 
                      title="Delete"
                      aria-label="Delete"
                    >
                      <i className={`bi ${deletingId === r.id ? 'bi-hourglass-split' : 'bi-trash3'}`}></i>
                    </button>
                  </div>
                </div>
                
                <h4 className="font-bold text-dark text-sm leading-tight mb-1">{r.name}</h4>
                <div className="text-xs text-text-muted mb-3 flex items-center gap-1">
                  <i className="bi bi-calendar-event"></i> {new Date(r.date).toLocaleDateString()}
                </div>
                
                <div className="mt-auto pt-3 border-t border-gray-50 text-xs">
                  {r.doctor && <div className="text-text-light"><span className="font-medium text-dark">Ref:</span> {r.doctor}</div>}
                  {r.notes && <div className="text-text-light truncate mt-0.5"><span className="font-medium text-dark">Note:</span> {r.notes}</div>}
                  {linkedAppt && (
                    <div className="mt-2 bg-amber-50 text-amber-700 px-2 py-1 rounded-md inline-block font-medium">
                      Appt: {new Date(linkedAppt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
