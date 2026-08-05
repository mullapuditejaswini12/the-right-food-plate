"use client";

import { useState } from "react";
import { Patient, Measurement, Appointment } from "@/lib/db";
import { addMeasurementAction, deleteMeasurementAction } from "@/app/actions/patients";
import { motion, AnimatePresence } from "framer-motion";
import { useAdminUI } from "@/components/Admin/UI/AdminUIContext";
import EmptyState from "@/components/Admin/UI/EmptyState";

export default function TabMeasurements({ patient, appointments = [], onUpdate }: { patient: Patient, appointments?: Appointment[], onUpdate?: () => void }) {
  const [isAdding, setIsAdding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string>("");
  const { confirmDialog, showToast } = useAdminUI();

  const [weight, setWeight] = useState("");
  const [bmi, setBmi] = useState("");
  const [waist, setWaist] = useState("");
  const [hip, setHip] = useState("");
  const [bodyFat, setBodyFat] = useState("");
  const [muscleMass, setMuscleMass] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Consultation Lock: check if selected appointment is editable
  const selectedAppt = appointments.find(a => a.id === selectedAppointmentId);
  const isFutureConsultation = selectedAppt ? new Date(selectedAppt.date) > new Date(new Date().toISOString().split('T')[0]) : false;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight || !date) return;
    if (isFutureConsultation) return;
    
    setIsSubmitting(true);
    const newMeasurement: Omit<Measurement, "id"> = {
      patientId: patient.id,
      date: date,
      weight: parseFloat(weight),
      bmi: bmi ? parseFloat(bmi) : undefined,
      waist: waist ? parseFloat(waist) : undefined,
      hip: hip ? parseFloat(hip) : undefined,
      bodyFat: bodyFat ? parseFloat(bodyFat) : undefined,
      muscleMass: muscleMass ? parseFloat(muscleMass) : undefined,
      appointmentId: selectedAppointmentId || undefined,
      consultationDate: selectedAppt?.date || undefined,
    };

    await addMeasurementAction(patient.id, newMeasurement, selectedAppointmentId || undefined);
    setIsAdding(false);
    setIsSubmitting(false);
    showToast("Measurement added successfully.", "success");
    if (onUpdate) onUpdate();
    
    // Reset
    setWeight(""); setBmi(""); setWaist(""); setHip(""); setBodyFat(""); setMuscleMass("");
    setSelectedAppointmentId("");
  };

  const handleDelete = async (measurementId: string) => {
    const confirmed = await confirmDialog({
      title: "Delete Measurement",
      message: "Are you sure you want to delete this record?",
      danger: true,
      confirmText: "Delete",
    });
    if (confirmed) {
      setDeletingId(measurementId);
      await deleteMeasurementAction(patient.id, measurementId);
      if (onUpdate) onUpdate();
      setDeletingId(null);
      showToast("Record deleted.", "success");
    }
  };

  const measurements = [...(patient.measurements || [])].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const editableAppointments = appointments.filter(a => a.status !== 'Cancelled');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] flex items-center gap-2">
          <i className="bi bi-rulers text-primary"></i> Body Measurements
        </h3>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="px-4 py-2 bg-dark text-white rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          <i className={`bi ${isAdding ? 'bi-x-lg' : 'bi-plus-lg'}`}></i> {isAdding ? 'Cancel' : 'Add Record'}
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gray-50 p-6 rounded-2xl border border-gray-100 overflow-hidden"
            onSubmit={handleSubmit}
          >
            {/* Appointment Selector */}
            {editableAppointments.length > 0 && (
              <div className="mb-4">
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Link to Consultation</label>
                <select 
                  value={selectedAppointmentId}
                  onChange={e => setSelectedAppointmentId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-primary text-sm bg-white"
                >
                  <option value="">-- General (no specific consultation) --</option>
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
                  <div className="text-xs text-amber-700">Measurements can only be recorded on or after the consultation date ({selectedAppt?.date}).</div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Date *</label>
                <input type="date" required value={date} onChange={e => setDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-primary text-sm" disabled={isFutureConsultation} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Weight (kg) *</label>
                <input type="number" step="0.1" required value={weight} onChange={e => setWeight(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-primary text-sm" placeholder="e.g. 70.5" disabled={isFutureConsultation} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">BMI</label>
                <input type="number" step="0.1" value={bmi} onChange={e => setBmi(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-primary text-sm" placeholder="e.g. 22.4" disabled={isFutureConsultation} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Body Fat (%)</label>
                <input type="number" step="0.1" value={bodyFat} onChange={e => setBodyFat(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-primary text-sm" placeholder="e.g. 18.5" disabled={isFutureConsultation} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Waist (cm)</label>
                <input type="number" step="0.1" value={waist} onChange={e => setWaist(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-primary text-sm" placeholder="e.g. 80" disabled={isFutureConsultation} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Hip (cm)</label>
                <input type="number" step="0.1" value={hip} onChange={e => setHip(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-primary text-sm" placeholder="e.g. 95" disabled={isFutureConsultation} />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Muscle Mass (kg)</label>
                <input type="number" step="0.1" value={muscleMass} onChange={e => setMuscleMass(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-primary text-sm" placeholder="e.g. 45" disabled={isFutureConsultation} />
              </div>
            </div>
            <div className="flex justify-end">
              <button disabled={isSubmitting || isFutureConsultation} type="submit" className="px-6 py-2 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-all disabled:opacity-50 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30">
                {isSubmitting ? 'Saving...' : 'Save Record'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {measurements.length === 0 ? (
        <EmptyState
          icon="bi-clipboard-data"
          title="No measurement records found."
          description="Click 'Add Record' to track a new body measurement."
          action={{ label: 'Add Record', onClick: () => setIsAdding(true) }}
        />
      ) : (
        <div className="overflow-x-auto border border-gray-100 rounded-2xl">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-text-muted uppercase text-[10px] font-bold tracking-wider">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Weight</th>
                <th className="px-4 py-3">BMI</th>
                <th className="px-4 py-3">Body Fat</th>
                <th className="px-4 py-3">Waist/Hip</th>
                <th className="px-4 py-3">Muscle Mass</th>
                <th className="px-4 py-3">Consultation</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {measurements.map(m => {
                const linkedAppt = m.appointmentId ? appointments.find(a => a.id === m.appointmentId) : null;
                return (
                  <tr key={m.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-semibold text-dark">{new Date(m.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-dark">{m.weight} kg</td>
                    <td className="px-4 py-3 text-text-light">{m.bmi || '-'}</td>
                    <td className="px-4 py-3 text-text-light">{m.bodyFat ? `${m.bodyFat}%` : '-'}</td>
                    <td className="px-4 py-3 text-text-light">{m.waist && m.hip ? `${m.waist}/${m.hip} cm` : '-'}</td>
                    <td className="px-4 py-3 text-text-light">{m.muscleMass ? `${m.muscleMass} kg` : '-'}</td>
                    <td className="px-4 py-3 text-text-light text-xs">
                      {linkedAppt ? (
                        <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-md font-medium">
                          {new Date(linkedAppt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button 
                        onClick={() => handleDelete(m.id)} 
                        disabled={deletingId === m.id}
                        className="text-rose-500 hover:text-rose-700 transition-colors disabled:opacity-50"
                        title="Delete Measurement"
                      >
                        <i className={`bi ${deletingId === m.id ? 'bi-hourglass-split' : 'bi-trash3'}`}></i>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
