"use client";

import { useState } from "react";
import { Patient, ConsultationNote, Appointment } from "@/lib/db";
import { addConsultationNoteAction, deleteConsultationNoteAction } from "@/app/actions/patients";
import { motion, AnimatePresence } from "framer-motion";
import { useAdminUI } from "@/components/Admin/UI/AdminUIContext";
import EmptyState from "@/components/Admin/UI/EmptyState";

export default function TabNotes({ patient, appointments = [], onUpdate }: { patient: Patient, appointments?: Appointment[], onUpdate?: () => void }) {
  const [isAdding, setIsAdding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string>("");
  const { confirmDialog, showToast } = useAdminUI();

  const [summary, setSummary] = useState("");
  const [observations, setObservations] = useState("");
  const [recommendations, setRecommendations] = useState("");
  const [privateNotes, setPrivateNotes] = useState("");
  
  // Consultation Lock: check if selected appointment is editable
  const selectedAppt = appointments.find(a => a.id === selectedAppointmentId);
  const isFutureConsultation = selectedAppt ? new Date(selectedAppt.date) > new Date(new Date().toISOString().split('T')[0]) : false;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary) return;
    if (isFutureConsultation) return;
    
    setIsSubmitting(true);
    
    const note: Omit<ConsultationNote, 'id' | 'date'> = {
      summary,
      observations,
      recommendations,
      privateNotes,
      appointmentId: selectedAppointmentId || undefined,
    };

    await addConsultationNoteAction(patient.id, note, selectedAppointmentId || undefined);
    setIsAdding(false);
    setIsSubmitting(false);
    showToast("Consultation note added successfully.", "success");
    if (onUpdate) onUpdate();
    
    // Reset
    setSummary(""); setObservations(""); setRecommendations(""); setPrivateNotes("");
    setSelectedAppointmentId("");
  };

  const handleDelete = async (noteId: string) => {
    const confirmed = await confirmDialog({
      title: "Delete Note",
      message: "Are you sure you want to delete this note?",
      danger: true,
      confirmText: "Delete",
    });
    if (confirmed) {
      setDeletingId(noteId);
      await deleteConsultationNoteAction(patient.id, noteId);
      if (onUpdate) onUpdate();
      setDeletingId(null);
      showToast("Note deleted.", "success");
    }
  };

  const notes = [...(patient.consultationNotes || [])].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const editableAppointments = appointments.filter(a => a.status !== 'Cancelled');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] flex items-center gap-2">
          <i className="bi bi-journal-medical text-primary"></i> Consultation Notes
        </h3>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="px-4 py-2 bg-dark text-white rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          <i className={`bi ${isAdding ? 'bi-x-lg' : 'bi-plus-lg'}`}></i> {isAdding ? 'Cancel' : 'New Note'}
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 overflow-hidden"
            onSubmit={handleSubmit}
          >
            {/* Appointment Selector */}
            {editableAppointments.length > 0 && (
              <div className="mb-4">
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Link to Consultation</label>
                <select 
                  value={selectedAppointmentId}
                  onChange={e => setSelectedAppointmentId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-blue-200 outline-none focus:border-blue-500 text-sm bg-white"
                >
                  <option value="">-- General Note (no specific consultation) --</option>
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
              <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3">
                <i className="bi bi-lock-fill text-amber-600 text-lg"></i>
                <div>
                  <div className="font-bold text-amber-800 text-sm">This consultation has not occurred yet</div>
                  <div className="text-xs text-amber-700">Notes can only be recorded on or after the consultation date ({selectedAppt?.date}).</div>
                </div>
              </div>
            )}

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Session Summary *</label>
                <input type="text" required value={summary} onChange={e => setSummary(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-blue-200 outline-none focus:border-blue-500 text-sm" placeholder="Brief overview of the consultation..." disabled={isFutureConsultation} />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-text-muted uppercase mb-1">Observations</label>
                  <textarea rows={4} value={observations} onChange={e => setObservations(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-blue-200 outline-none focus:border-blue-500 text-sm resize-none" placeholder="Clinical observations, patient feedback..." disabled={isFutureConsultation} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-muted uppercase mb-1">Recommendations</label>
                  <textarea rows={4} value={recommendations} onChange={e => setRecommendations(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-blue-200 outline-none focus:border-blue-500 text-sm resize-none" placeholder="Actionable advice, lifestyle changes..." disabled={isFutureConsultation} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-rose-500 uppercase mb-1 flex items-center gap-1"><i className="bi bi-lock-fill"></i> Private Notes (Visible only to you)</label>
                <textarea rows={3} value={privateNotes} onChange={e => setPrivateNotes(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-rose-200 outline-none focus:border-rose-500 bg-rose-50/50 text-sm resize-none" placeholder="Internal thoughts, flags..." disabled={isFutureConsultation} />
              </div>
            </div>
            
            <div className="flex justify-end">
              <button disabled={isSubmitting || isFutureConsultation} type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all disabled:opacity-50 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-blue-300">
                {isSubmitting ? 'Saving...' : 'Save Consultation Note'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {notes.length === 0 ? (
        <EmptyState
          icon="bi-journal-medical"
          title="No consultation notes yet."
          description="Click 'New Note' to add a consultation note."
          action={{ label: 'New Note', onClick: () => setIsAdding(true) }}
        />
      ) : (
        <div className="space-y-6">
          {notes.map(n => {
            const linkedAppt = n.appointmentId ? appointments.find(a => a.id === n.appointmentId) : null;
            return (
              <div key={n.id} className="bg-white border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] rounded-2xl overflow-hidden relative">
                <div className="absolute top-0 left-0 w-1 h-full bg-blue-400"></div>
                
                <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-blue-500 shadow-sm">
                      <i className="bi bi-chat-text-fill"></i>
                    </div>
                    <div>
                      <h4 className="font-bold text-dark text-base">{n.summary}</h4>
                      <div className="text-xs text-text-muted flex items-center gap-3">
                        <span className="flex items-center gap-1"><i className="bi bi-calendar-event"></i> {new Date(n.date).toLocaleString()}</span>
                        {linkedAppt && (
                          <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-md font-medium">
                            Consultation: {new Date(linkedAppt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete(n.id)}
                    disabled={deletingId === n.id}
                    className="w-8 h-8 rounded-full hover:bg-rose-100 flex items-center justify-center text-gray-400 hover:text-rose-500 transition-colors disabled:opacity-50 active:scale-[0.95]"
                    title="Delete Note"
                    aria-label="Delete Note"
                  >
                    <i className={`bi ${deletingId === n.id ? 'bi-hourglass-split' : 'bi-trash3'}`}></i>
                  </button>
                </div>
                
                <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {n.observations && (
                    <div>
                      <h5 className="text-[10px] uppercase font-bold text-text-muted tracking-wider mb-2">Observations</h5>
                      <p className="text-sm text-dark whitespace-pre-wrap leading-relaxed">{n.observations}</p>
                    </div>
                  )}
                  {n.recommendations && (
                    <div>
                      <h5 className="text-[10px] uppercase font-bold text-text-muted tracking-wider mb-2">Recommendations</h5>
                      <p className="text-sm text-dark whitespace-pre-wrap leading-relaxed">{n.recommendations}</p>
                    </div>
                  )}
                </div>
                
                {n.privateNotes && (
                  <div className="p-4 mx-5 mb-5 bg-rose-50 border border-rose-100 rounded-xl">
                    <h5 className="text-[10px] uppercase font-bold text-rose-600 tracking-wider mb-1 flex items-center gap-1">
                      <i className="bi bi-lock-fill"></i> Private Note
                    </h5>
                    <p className="text-sm text-rose-800 whitespace-pre-wrap">{n.privateNotes}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
