/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { fetchDashboardData, deletePatientAction } from "@/app/actions/booking";
import { Patient, Appointment } from "@/lib/db";
import { mapLeadSource } from "@/lib/leadSources";
import { motion, AnimatePresence } from "framer-motion";
import { useAdminUI } from "@/components/Admin/UI/AdminUIContext";
import { TableSkeleton } from "@/components/Admin/UI/Skeletons";
import EmptyState from "@/components/Admin/UI/EmptyState";
import { BookingProvider, useBooking } from "@/components/Booking/BookingContext";
import BookingModal from "@/components/Booking/BookingModal";
import IntakeForm from "@/components/IntakeForm";
import Link from "next/link";

function PatientsCRMContent() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filters & Sorting
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [sortBy, setSortBy] = useState<string>("Newest");

  const [isNewPatientModalOpen, setIsNewPatientModalOpen] = useState(false);
  const { showToast, confirmDialog } = useAdminUI();
  const router = useRouter();
  
  // Search logic
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);
  
  const { setIsOpen: setBookingOpen, setPatientData } = useBooking();

  const loadData = async () => {
    setIsLoading(true);
    const result = await fetchDashboardData();
    setPatients(result.patients || []);
    setAppointments(result.appointments || []);
    setIsLoading(false);
  };

  useEffect(() => {
     
    loadData();

    const handleFocus = () => loadData();
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, []);

  const handleDelete = async (patientId: string) => {
    const confirmed = await confirmDialog({
      title: "Delete Patient",
      message: "Are you sure you want to delete this patient? This will also cancel and remove ALL of their associated appointments permanently.",
      danger: true,
      confirmText: "Delete Permanently"
    });
    if (confirmed) {
      const res = await deletePatientAction(patientId);
      if (res.success) {
        showToast("Patient deleted successfully");
        setPatients(patients.filter(p => p.id !== patientId));
      } else {
        showToast("Failed to delete patient.", "error");
      }
    }
  };

  // Filter & Sort Logic
  const filteredPatients = patients.filter(p => {
    const matchesSearch = 
      p.fullName.toLowerCase().includes(debouncedSearch.toLowerCase()) || 
      p.email.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      p.phone.includes(debouncedSearch);
      
    const matchesStatus = statusFilter === "All" || p.status === statusFilter || (!p.status && statusFilter === "Lead");
    
    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
    if (sortBy === "Newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortBy === "Oldest") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (sortBy === "Alphabetical") return a.fullName.localeCompare(b.fullName);
    
    // Sort by Last Consultation
    if (sortBy === "LastConsultation") {
      const aAppt = appointments.filter(apt => apt.patientId === a.id && new Date(apt.date) <= new Date()).sort((x,y) => new Date(y.date).getTime() - new Date(x.date).getTime())[0];
      const bAppt = appointments.filter(apt => apt.patientId === b.id && new Date(apt.date) <= new Date()).sort((x,y) => new Date(y.date).getTime() - new Date(x.date).getTime())[0];
      
      const aDate = aAppt ? new Date(aAppt.date).getTime() : 0;
      const bDate = bAppt ? new Date(bAppt.date).getTime() : 0;
      return bDate - aDate;
    }
    return 0;
  });

  if (isLoading) {
    return <TableSkeleton rows={6} cols={5} />;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-3xl font-bold font-[var(--font-heading)] text-dark mb-1">Patients CRM</h2>
          <p className="text-text-light text-sm">Manage patient profiles, medical records, and lifecycle.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <button 
            onClick={() => setIsNewPatientModalOpen(true)}
            className="px-6 py-3 bg-primary text-white font-medium rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2 whitespace-nowrap active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2"
          >
            <i className="bi bi-person-plus"></i> New Patient
          </button>
        </div>
      </div>

      {/* Advanced Filters */}
      <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative w-full md:flex-1">
          <i className="bi bi-search absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"></i>
          <input 
            ref={searchInputRef}
            type="text" 
            placeholder="Search by name, email, or phone... (⌘/)" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-10 py-3 rounded-2xl border border-gray-200 focus:border-primary bg-gray-50 outline-none transition-all text-sm focus-visible:ring-2 focus-visible:ring-primary/30"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Clear search"
            >
              <i className="bi bi-x-circle-fill text-sm"></i>
            </button>
          )}
        </div>

        <div className="flex w-full md:w-auto gap-4">
          <div className="w-full md:w-48 relative">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-4 pr-10 py-3 rounded-2xl border border-gray-200 bg-gray-50 outline-none appearance-none text-sm text-dark font-medium cursor-pointer focus:border-primary transition-all"
            >
              <option value="All">All Statuses</option>
              <option value="Lead">Lead</option>
              <option value="Consultation Scheduled">Consultation Scheduled</option>
              <option value="Active Program">Active Program</option>
              <option value="Completed">Completed</option>
            </select>
            <i className="bi bi-chevron-down absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"></i>
          </div>

          <div className="w-full md:w-48 relative">
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full pl-4 pr-10 py-3 rounded-2xl border border-gray-200 bg-gray-50 outline-none appearance-none text-sm text-dark font-medium cursor-pointer focus:border-primary transition-all"
            >
              <option value="Newest">Sort: Newest First</option>
              <option value="Oldest">Sort: Oldest First</option>
              <option value="Alphabetical">Sort: A-Z</option>
              <option value="LastConsultation">Sort: Last Consultation</option>
            </select>
            <i className="bi bi-sort-down absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"></i>
          </div>
        </div>
      </div>
      
      <div className="text-sm text-text-muted font-medium mb-4">
        Showing {filteredPatients.length} of {patients.length} patients
      </div>

      {/* New Patient Modal */}
      <AnimatePresence>
        {isNewPatientModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-dark/60 backdrop-blur-md" onClick={() => setIsNewPatientModalOpen(false)}></div>
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="relative bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl">
              <div className="sticky top-0 bg-white/90 backdrop-blur-md z-10 px-8 py-5 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-2xl font-bold text-dark font-[var(--font-heading)]">Add New Patient</h3>
                <button onClick={() => setIsNewPatientModalOpen(false)} className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500 transition-colors active:scale-[0.95]" aria-label="Close modal">
                  <i className="bi bi-x-lg"></i>
                </button>
              </div>
              <div className="p-8 pt-6">
                <IntakeForm isAdmin={true} defaultSource="Manual Entry" onSuccess={(patientId) => {
                  setIsNewPatientModalOpen(false);
                  showToast("Patient created successfully!");
                  if (patientId) {
                    router.push(`/admin/patients/${patientId}`);
                  } else {
                    loadData();
                  }
                }} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Table */}
      <div className="bg-white border border-gray-100 rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 text-text-muted text-[11px] font-bold uppercase tracking-wider bg-gray-50/50 sticky top-0 z-[1]">
                <th className="p-5 pl-8">Patient / Contact</th>
                <th className="p-5">Clinical Profile</th>
                <th className="p-5">Status & Source</th>
                <th className="p-5">History</th>
                <th className="p-5 pr-8 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 bg-white">
              <AnimatePresence>
                {filteredPatients.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <EmptyState
                        icon="bi-people"
                        title="No Patients Found"
                        description={searchTerm || statusFilter !== "All" ? "No patients match your current filters." : "No patients found in the system."}
                        action={searchTerm || statusFilter !== "All" ? { label: 'Clear Filters', onClick: () => { setSearchTerm(''); setStatusFilter('All'); } } : { label: 'Add Patient', onClick: () => setIsNewPatientModalOpen(true) }}
                        compact
                      />
                    </td>
                  </tr>
                ) : (
                  filteredPatients.map((patient: Patient) => (
                    <motion.tr 
                      key={patient.id} 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="hover:bg-gray-50/80 transition-colors group cursor-pointer"
                    >
                      <td className="p-5 pl-8">
                        <Link href={`/admin/patients/${patient.id}`} className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xl shrink-0">
                            {patient.fullName.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-dark text-sm group-hover:text-primary transition-colors">{patient.fullName}</div>
                            <div className="text-xs text-text-muted mt-0.5">{patient.email}</div>
                            <div className="text-xs text-text-light mt-0.5 font-mono">{patient.phone}</div>
                          </div>
                        </Link>
                      </td>
                      <td className="p-5">
                        <div className="text-xs text-text-light space-y-1">
                          <div><span className="font-medium text-dark">Age:</span> {patient.age || '-'} • {patient.gender || '-'}</div>
                          <div className="truncate max-w-[150px]" title={patient.concern}><span className="font-medium text-dark">Primary:</span> {patient.concern || patient.medicalCondition || '-'}</div>
                          {patient.tags && patient.tags.length > 0 && (
                            <div className="flex gap-1 mt-1">
                              {patient.tags.slice(0, 2).map(tag => (
                                <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md text-[9px] uppercase font-bold tracking-wider">{tag}</span>
                              ))}
                              {patient.tags.length > 2 && <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md text-[9px] font-bold">+{patient.tags.length - 2}</span>}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-5">
                        <div className="text-xs text-text-light space-y-2">
                          <div className="flex items-center gap-2">
                            <span className={`px-2.5 py-1 rounded-lg text-[10px] uppercase font-bold tracking-wider ${patient.status === 'Lead' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                              {patient.status || (patient.id.startsWith('PAT') ? 'Lead' : 'Lead')}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-400"><i className="bi bi-box-arrow-in-right"></i></span> 
                            <span className="font-medium text-dark text-xs">{mapLeadSource(patient.leadSource)}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-5">
                        <div className="text-xs space-y-1.5">
                          <div className="text-text-muted font-medium"><i className="bi bi-calendar-plus mr-1"></i> Added: {new Date(patient.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric'})}</div>
                          {(() => {
                            const pAppts = appointments.filter(a => a.patientId === patient.id).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
                            const nextAppt = pAppts.find(a => new Date(a.date) >= new Date());
                            const pastAppt = [...pAppts].reverse().find(a => new Date(a.date) < new Date());
                            
                            return (
                              <>
                                {pastAppt && <div className="text-text-muted flex items-center gap-1"><i className="bi bi-clock-history"></i> Last: {new Date(pastAppt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>}
                                {nextAppt && <div className="text-primary font-bold flex items-center gap-1"><i className="bi bi-calendar-event"></i> Next: {new Date(nextAppt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>}
                              </>
                            );
                          })()}
                        </div>
                      </td>
                      <td className="p-5 pr-8 text-right">
                         <div className="flex items-center justify-end gap-2 relative z-10">
                           {(!patient.status || patient.status === 'Lead') && (
                             <button
                               onClick={(e) => {
                                 e.stopPropagation();
                                 setPatientData({
                                   fullName: patient.fullName,
                                   email: patient.email,
                                   phone: patient.phone,
                                   id: patient.id
                                 });
                                 setBookingOpen(true);
                               }}
                               className="px-3 py-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 font-bold text-xs rounded-xl transition-colors whitespace-nowrap flex items-center gap-1 shadow-sm active:scale-[0.95]"
                             >
                               <i className="bi bi-calendar-check"></i> Book Now
                             </button>
                           )}
                           <Link
                             href={`/admin/patients/${patient.id}`}
                             className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-500 hover:bg-primary hover:text-white transition-colors shadow-sm active:scale-[0.93]"
                             title="View Full Profile"
                             aria-label="View Full Profile"
                             onClick={(e) => e.stopPropagation()}
                           >
                              <i className="bi bi-arrow-right"></i>
                           </Link>
                           <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(patient.id);
                              }}
                               className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-400 hover:bg-rose-50 hover:text-rose-500 transition-colors active:scale-[0.93] focus-visible:ring-2 focus-visible:ring-rose-500/30 outline-none"
                               title="Delete Patient"
                               aria-label="Delete Patient"
                           >
                              <i className="bi bi-trash3"></i>
                           </button>
                         </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}

export default function PatientsCRM() {
  return (
    <BookingProvider>
      <PatientsCRMContent />
      <BookingModal />
    </BookingProvider>
  );
}
