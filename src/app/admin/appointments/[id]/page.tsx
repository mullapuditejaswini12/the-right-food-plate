/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  fetchAppointmentDetails, 
  updateAppointmentStatusAction, 
  deleteAppointmentAction,
  addInternalNoteAction,
  editAppointmentPatientAction,
  rescheduleAppointmentAction,
  fetchAvailability
} from "@/app/actions/booking";
import { AppointmentStatus, Patient, TimelineEvent } from "@/lib/db";
import { mapLeadSource } from "@/lib/leadSources";
import { GeneratedSlot } from "@/lib/scheduling";
import { useAdminUI } from "@/components/Admin/UI/AdminUIContext";
import StatusBadge from "@/components/Admin/UI/StatusBadge";
import { AppointmentDetailSkeleton } from "@/components/Admin/UI/Skeletons";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

export default function AppointmentDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

   
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const { showToast, confirmDialog } = useAdminUI();

  // States
  const [internalNotes, setInternalNotes] = useState("");
  const [isSavingNotes, setIsSavingNotes] = useState(false);

  // Modals
  const [showEditModal, setShowEditModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);

  // Edit Patient State
  const [editForm, setEditForm] = useState<Partial<Patient>>({});

  // Reschedule State
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleSlots, setRescheduleSlots] = useState<GeneratedSlot[]>([]);
  const [isFetchingSlots, setIsFetchingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [isRescheduling, setIsRescheduling] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    const result = await fetchAppointmentDetails(id);
    if (!result) {
      router.push("/admin");
      return;
    }
    setData(result);
    setInternalNotes(result.internalNotes || "");
    setEditForm(result.patient || {});
    setIsLoading(false);
  };

  useEffect(() => {
     
    loadData();
     
  }, [id]);

  const handleStatusChange = async (newStatus: AppointmentStatus) => {
    const result = await updateAppointmentStatusAction(id, newStatus);
    if (result && typeof result === 'object' && 'success' in result) {
      if (result.success) {
        showToast(`Appointment status updated to ${newStatus}`);
        loadData();
      } else {
        showToast(result.error || "Failed to update status", "error");
      }
    } else if (result) {
      showToast(`Appointment status updated to ${newStatus}`);
      loadData();
    } else {
      showToast("Failed to update status", "error");
    }
  };

  const handleDelete = async () => {
    const confirmed = await confirmDialog({
      title: "Delete Appointment",
      message: "Are you sure you want to permanently delete this appointment?",
      danger: true,
      confirmText: "Delete",
    });
    if (confirmed) {
      const success = await deleteAppointmentAction(id);
      if (success) {
        router.push("/admin");
      }
    }
  };

  const handleSaveNotes = async () => {
    setIsSavingNotes(true);
    const success = await addInternalNoteAction(id, internalNotes);
    if (success) loadData();
    setIsSavingNotes(false);
  };

  const handleSaveEdit = async () => {
    const success = await editAppointmentPatientAction(id, editForm);
    if (success) {
      setShowEditModal(false);
      loadData();
      showToast("Patient details updated successfully.", "success");
    } else {
      showToast("Failed to save changes.", "error");
    }
  };

  // Reschedule Flow
  const handleDateChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const date = e.target.value;
    setRescheduleDate(date);
    setSelectedSlot("");
    if (date) {
      setIsFetchingSlots(true);
      const slots = await fetchAvailability(date);
      setRescheduleSlots(slots);
      setIsFetchingSlots(false);
    } else {
      setRescheduleSlots([]);
    }
  };

  const submitReschedule = async () => {
    if (!rescheduleDate || !selectedSlot) return;
    setIsRescheduling(true);
    const [start, end] = selectedSlot.split(' - ');
    const result = await rescheduleAppointmentAction(id, rescheduleDate, start, end);
    setIsRescheduling(false);
    if (result.success) {
      setShowRescheduleModal(false);
      loadData();
      showToast("Appointment rescheduled successfully.", "success");
    } else {
      showToast(result.error || "An error occurred.", "error");
    }
  };



  if (isLoading || !data) {
    return <AppointmentDetailSkeleton />;
  }

  const patient = data.patient;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <Link href="/admin" className="text-text-muted hover:text-dark text-sm flex items-center gap-2 mb-3">
            <i className="bi bi-arrow-left"></i> Back to Dashboard
          </Link>
          <div className="flex items-center gap-4 mb-1">
            <h2 className="text-3xl font-bold font-[var(--font-heading)] text-dark">Appointment Details</h2>
            <StatusBadge status={data.status} size="md" />
          </div>
          <div className="flex flex-col gap-1 mt-2">
            <p className="text-text-light text-sm font-mono tracking-wide">ID: {data.id}</p>
            {data.bookingReference && (
              <p className="text-primary text-sm font-bold font-mono bg-primary/5 px-2 py-0.5 rounded-md inline-block w-fit">
                Ref: {data.bookingReference}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {data.status !== 'Completed' && data.status !== 'Cancelled' && (
            <>
              <button onClick={() => handleStatusChange("Completed")} className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-sm font-bold hover:bg-blue-100 transition-colors border border-blue-100 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2">Mark Completed</button>
              <button onClick={() => setShowRescheduleModal(true)} className="px-4 py-2 bg-gray-100 text-dark rounded-xl text-sm font-bold hover:bg-gray-200 transition-colors border border-gray-200 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-gray-300 focus-visible:ring-offset-2">Reschedule</button>
              <button onClick={() => handleStatusChange("Cancelled")} className="px-4 py-2 bg-yellow-50 text-yellow-600 rounded-xl text-sm font-bold hover:bg-yellow-100 transition-colors border border-yellow-100 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2">Cancel</button>
              {data.status !== 'No Show' && (
                <button onClick={() => handleStatusChange("No Show")} className="px-4 py-2 bg-gray-50 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-100 transition-colors border border-gray-100 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-gray-300 focus-visible:ring-offset-2">No Show</button>
              )}
            </>
          )}
          <button onClick={handleDelete} className="px-4 py-2 bg-rose-50 text-rose-600 rounded-xl text-sm font-bold hover:bg-rose-100 transition-colors border border-rose-100 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2">Delete</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Info Cards */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Patient Card */}
          <div className="bg-white p-6 sm:p-8 rounded-[32px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
            <div className="flex justify-between items-center mb-6 border-b border-gray-50 pb-4">
              <h3 className="text-xl font-bold text-dark font-[var(--font-heading)]"><i className="bi bi-person-badge text-primary mr-2"></i> Patient Information</h3>
              <button onClick={() => setShowEditModal(true)} className="text-primary hover:text-primary-dark text-sm font-bold flex items-center gap-1 active:scale-[0.97] p-1 rounded-md focus-visible:ring-2 focus-visible:ring-primary/50">
                <i className="bi bi-pencil-square"></i> Edit
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-4">
              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Full Name</div>
                <div className="text-dark font-medium">{patient?.fullName}</div>
              </div>
              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Contact Details</div>
                <div className="text-dark font-medium"><i className="bi bi-telephone text-text-light mr-1"></i> {patient?.phone}</div>
                <div className="text-dark font-medium"><i className="bi bi-envelope text-text-light mr-1"></i> {patient?.email}</div>
              </div>
              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Vitals & Demographics</div>
                <div className="text-dark font-medium">{patient?.age || '-'} yrs • {patient?.gender || '-'}</div>
                <div className="text-dark font-medium">{patient?.height || '-'} • {patient?.weight || '-'}</div>
              </div>
              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Clinical Concern</div>
                <span className="text-sm font-bold bg-primary/10 text-primary px-3 py-1 rounded-lg border border-primary/20 inline-block mt-1">
                  {patient?.concern || patient?.medicalCondition || "General Consultation"}
                </span>
              </div>
              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Lead Source</div>
                <div className="mt-1">
                  <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 w-fit border border-gray-200">
                    <i className="bi bi-diagram-3"></i> {mapLeadSource(data.leadSource || patient?.leadSource)}
                  </span>
                </div>
              </div>
              {patient?.notes && (
                <div className="sm:col-span-2 bg-gray-50 p-4 rounded-2xl border border-gray-100 mt-2">
                  <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-2">Patient&apos;s Notes</div>
                  <p className="text-sm text-dark leading-relaxed">{patient.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Schedule Card */}
          <div className="bg-white p-6 sm:p-8 rounded-[32px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
            <div className="flex justify-between items-center mb-6 border-b border-gray-50 pb-4">
              <h3 className="text-xl font-bold text-dark font-[var(--font-heading)]">
                <i className="bi bi-calendar-event text-primary mr-2"></i> Scheduling Information
              </h3>
              {data.meetingLink && (
                <a 
                  href={data.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-[#E8F0FE] text-blue-700 text-sm font-bold rounded-xl hover:bg-blue-100 transition-colors flex items-center gap-2 border border-blue-200"
                >
                  <i className="bi bi-camera-video-fill"></i> Join Google Meet
                </a>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-4">
              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Scheduled Date</div>
                <div className="text-dark font-medium text-lg">
                  {new Date(data.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'})}
                </div>
              </div>
              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Internal Time Allocation</div>
                <div className="text-dark font-medium text-lg bg-green-50 text-green-700 px-3 py-1 rounded-lg inline-block border border-green-200">
                  {data.startTime} - {data.endTime} <span className="text-xs uppercase ml-1">IST</span>
                </div>
              </div>
              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Package Details</div>
                <div className="text-dark font-medium text-sm">
                  {data.packageName || "General Consultation"}
                </div>
                <div className="text-dark font-bold mt-0.5">
                  ₹{data.packagePrice || 0}
                </div>
              </div>
              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Booking Timestamp</div>
                <div className="text-dark font-medium text-sm text-text-muted">
                  {new Date(data.createdAt).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })} IST
                </div>
              </div>
              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Completed At</div>
                <div className="text-dark font-medium text-sm text-text-muted">
                  {data.completedAt ? new Date(data.completedAt).toLocaleString() : '—'}
                </div>
              </div>
            </div>
          </div>

          {/* Billing & Package Card */}
          <div className="bg-white p-6 sm:p-8 rounded-[32px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
            <div className="flex justify-between items-center mb-6 border-b border-gray-50 pb-4">
              <h3 className="text-xl font-bold text-dark font-[var(--font-heading)]"><i className="bi bi-credit-card text-primary mr-2"></i> Billing & Package Details</h3>
              <StatusBadge status={data.paymentStatus || 'Pending'} size="md" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-4">
              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Selected Package</div>
                <div className="text-dark font-bold text-lg">{data.packageName || 'Online Consultation'}</div>
                {data.packagePrice !== undefined && <div className="text-primary font-bold">₹{data.packagePrice}</div>}
              </div>
              
              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Add-ons</div>
                {data.optionalAddons && data.optionalAddons.length > 0 ? (
                  <div className="flex flex-wrap gap-2 mt-1">
                    {data.optionalAddons.map((addon: string) => (
                      <span key={addon} className="text-xs font-bold bg-gray-100 text-dark px-2 py-1 rounded-md">{addon}</span>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-text-muted">No add-ons selected</div>
                )}
              </div>

              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Booking ID</div>
                <div className="text-dark font-medium text-sm font-mono">{data.bookingId || data.id}</div>
              </div>
              
              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Transaction ID</div>
                <div className="text-dark font-medium text-sm font-mono">{data.transactionId || '—'}</div>
              </div>

              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Invoice Number</div>
                <div className="text-dark font-medium text-sm font-mono">{data.invoiceNumber || '—'}</div>
              </div>
              
              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Receipt Number</div>
                <div className="text-dark font-medium text-sm font-mono">{data.receiptNumber || '—'}</div>
              </div>

              <div>
                <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Invoice Status</div>
                <div className="text-dark font-medium text-sm">{data.invoiceStatus || 'Pending'}</div>
                {data.invoiceId && <div className="text-text-muted font-mono text-xs mt-1">{data.invoiceId}</div>}
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Timeline & Notes */}
        <div className="space-y-6">
          
          {/* Internal Notes */}
          <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
            <h3 className="text-lg font-bold text-dark font-[var(--font-heading)] mb-4">
              <i className="bi bi-journal-medical text-primary mr-2"></i> Internal Notes
            </h3>
            <p className="text-xs text-text-light mb-4">These notes are strictly for administrative use. Patients cannot see them.</p>
            <textarea
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              className="w-full h-32 p-4 rounded-2xl border border-gray-200 focus:border-primary text-sm shadow-sm outline-none resize-none mb-4"
              placeholder="Add consultation notes, prescriptions, or private remarks here..."
            />
            <button 
              onClick={handleSaveNotes}
              disabled={isSavingNotes || internalNotes === data.internalNotes}
              className="w-full py-3 bg-dark text-white rounded-xl text-sm font-medium hover:bg-primary transition-colors disabled:opacity-50 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 flex justify-center items-center gap-2"
            >
              {isSavingNotes ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Saving...</>
              ) : "Save Notes"}
            </button>
          </div>

          {/* Timeline */}
          <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
            <h3 className="text-lg font-bold text-dark font-[var(--font-heading)] mb-6">
              <i className="bi bi-clock-history text-primary mr-2"></i> Audit Timeline
            </h3>
            
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
              {data.timeline?.slice().reverse().map((event: TimelineEvent, idx: number) => (
                <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-5 h-5 rounded-full border-2 border-white bg-primary shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10"></div>
                  <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-1.25rem)] bg-white p-4 rounded-xl border border-gray-100 shadow-sm ml-4 md:ml-0 md:group-odd:text-right md:group-even:text-left">
                    <div className="flex items-center justify-between md:group-odd:justify-end gap-2 mb-1">
                      <div className="font-bold text-dark text-sm">{event.action}</div>
                    </div>
                    <div className="text-xs text-text-muted">{new Date(event.timestamp).toLocaleString()} • {event.author}</div>
                  </div>
                </div>
              ))}
              {!data.timeline?.length && (
                <div className="text-center text-sm text-text-muted italic py-4">No timeline events recorded.</div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Edit Patient Modal */}
      <AnimatePresence>
        {showEditModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-dark/40 backdrop-blur-sm p-4">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white w-full max-w-2xl rounded-[32px] overflow-hidden shadow-2xl">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h3 className="text-xl font-bold font-[var(--font-heading)]">Edit Patient Information</h3>
                <button onClick={() => setShowEditModal(false)} className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-full hover:bg-gray-300 active:scale-[0.95]" aria-label="Close modal"><i className="bi bi-x-lg"></i></button>
              </div>
              <div className="p-6 sm:p-8 overflow-y-auto max-h-[70vh] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-text-muted uppercase mb-1">Full Name</label>
                  <input type="text" value={editForm.fullName || ""} onChange={e => setEditForm({...editForm, fullName: e.target.value})} className="w-full p-3 rounded-xl border border-gray-200 focus:border-primary outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-muted uppercase mb-1">Email</label>
                  <input type="email" value={editForm.email || ""} onChange={e => setEditForm({...editForm, email: e.target.value})} className="w-full p-3 rounded-xl border border-gray-200 focus:border-primary outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-muted uppercase mb-1">Phone</label>
                  <input type="tel" value={editForm.phone || ""} onChange={e => setEditForm({...editForm, phone: e.target.value})} className="w-full p-3 rounded-xl border border-gray-200 focus:border-primary outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-muted uppercase mb-1">Age</label>
                  <input type="number" value={editForm.age || ""} onChange={e => setEditForm({...editForm, age: Number(e.target.value)})} className="w-full p-3 rounded-xl border border-gray-200 focus:border-primary outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-muted uppercase mb-1">Gender</label>
                  <select value={editForm.gender || ""} onChange={e => setEditForm({...editForm, gender: e.target.value})} className="w-full p-3 rounded-xl border border-gray-200 focus:border-primary outline-none bg-white">
                    <option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-muted uppercase mb-1">Height</label>
                  <input type="text" value={editForm.height || ""} onChange={e => setEditForm({...editForm, height: e.target.value})} className="w-full p-3 rounded-xl border border-gray-200 focus:border-primary outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-muted uppercase mb-1">Weight</label>
                  <input type="text" value={editForm.weight || ""} onChange={e => setEditForm({...editForm, weight: e.target.value})} className="w-full p-3 rounded-xl border border-gray-200 focus:border-primary outline-none" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-text-muted uppercase mb-1">Medical Condition</label>
                  <input type="text" value={editForm.medicalCondition || ""} onChange={e => setEditForm({...editForm, medicalCondition: e.target.value})} className="w-full p-3 rounded-xl border border-gray-200 focus:border-primary outline-none" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-text-muted uppercase mb-1">Patient Notes</label>
                  <textarea value={editForm.notes || ""} onChange={e => setEditForm({...editForm, notes: e.target.value})} className="w-full h-24 p-3 rounded-xl border border-gray-200 focus:border-primary outline-none resize-none" />
                </div>
              </div>
              <div className="p-6 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50">
                <button onClick={() => setShowEditModal(false)} className="px-6 py-2 rounded-xl border border-gray-200 bg-white font-medium hover:bg-gray-50 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-gray-300 focus-visible:ring-offset-2">Cancel</button>
                <button onClick={handleSaveEdit} className="px-6 py-2 rounded-xl bg-primary text-white font-bold hover:bg-primary-dark active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2">Save Changes</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reschedule Modal */}
      <AnimatePresence>
        {showRescheduleModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-dark/40 backdrop-blur-sm p-4">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white w-full max-w-md rounded-[32px] overflow-hidden shadow-2xl">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h3 className="text-xl font-bold font-[var(--font-heading)]">Reschedule</h3>
                <button onClick={() => setShowRescheduleModal(false)} className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-full hover:bg-gray-300"><i className="bi bi-x-lg"></i></button>
              </div>
              
              <div className="p-6 sm:p-8">
                <div className="mb-6">
                  <label className="block text-xs font-bold text-text-muted uppercase mb-2">Select New Date</label>
                  <input 
                    type="date" 
                    min={new Date().toISOString().split('T')[0]}
                    value={rescheduleDate} 
                    onChange={handleDateChange} 
                    className="w-full p-4 rounded-xl border border-gray-200 focus:border-primary outline-none" 
                  />
                </div>

                {isFetchingSlots && <div className="text-center py-4 text-sm text-text-muted">Loading available slots...</div>}

                {rescheduleDate && !isFetchingSlots && (
                  <div className="mb-4">
                    <label className="block text-xs font-bold text-text-muted uppercase mb-2">Select New Block</label>
                    <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
                      {rescheduleSlots.filter(s => s.status !== 'UNAVAILABLE').length === 0 ? (
                        <div className="text-center p-4 bg-gray-50 rounded-xl text-sm text-text-muted">No slots available on this date.</div>
                      ) : (
                        rescheduleSlots.filter(s => s.status !== 'UNAVAILABLE').map((slot, idx) => (
                          <button
                            key={idx}
                            disabled={slot.status === 'FULL'}
                            onClick={() => setSelectedSlot(`${slot.startTime} - ${slot.endTime}`)}
                            className={`p-3 rounded-xl border text-sm font-bold flex justify-between transition-all ${
                              selectedSlot === `${slot.startTime} - ${slot.endTime}` 
                                ? 'bg-primary text-white border-primary shadow-md' 
                                : slot.status === 'FULL' 
                                  ? 'bg-gray-50 border-gray-100 text-gray-400 cursor-not-allowed opacity-60'
                                  : 'bg-white border-gray-200 text-dark hover:border-primary'
                            }`}
                          >
                            <span>{slot.startTime} - {slot.endTime}</span>
                            <span>{slot.status === 'FULL' ? 'Full' : `${slot.available}/${slot.totalCapacity} Left`}</span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50">
                <button onClick={() => setShowRescheduleModal(false)} className="px-6 py-2 rounded-xl border border-gray-200 bg-white font-medium hover:bg-gray-50">Cancel</button>
                <button 
                  onClick={submitReschedule} 
                  disabled={!selectedSlot || isRescheduling}
                  className="px-6 py-2 rounded-xl bg-primary text-white font-bold hover:bg-primary-dark disabled:opacity-50 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none"
                >
                  {isRescheduling ? "Processing..." : "Confirm Move"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
