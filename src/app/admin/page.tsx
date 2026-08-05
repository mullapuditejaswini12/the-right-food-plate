"use client";

import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { fetchDashboardData, updateAppointmentStatusAction, deleteAppointmentAction, bulkUpdateStatusAction, bulkDeleteAppointmentsAction } from "@/app/actions/booking";
import { AppointmentStatus, Patient, Appointment } from "@/lib/db";
import { useAdminUI } from "@/components/Admin/UI/AdminUIContext";
import StatusBadge from "@/components/Admin/UI/StatusBadge";
import { DashboardSkeleton } from "@/components/Admin/UI/Skeletons";
import EmptyState from "@/components/Admin/UI/EmptyState";
import AnimatedNumber from "@/components/Admin/UI/AnimatedNumber";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

export default function AdminDashboard() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const { showToast, confirmDialog } = useAdminUI();

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [filterDate, setFilterDate] = useState<string>("All");
  const [sortOrder, setSortOrder] = useState<"Newest" | "Oldest">("Newest");

  // Bulk Actions
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  // Search debounce
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);
  
  // Cmd+/ to focus search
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

  const loadData = async () => {
    setIsLoading(true);
    const result = await fetchDashboardData();
    setData(result);
    setIsLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();

    // Ensure UI is synchronized when user switches back to this tab
    const handleFocus = () => loadData();
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, []);

  const handleStatusChange = async (id: string, newStatus: AppointmentStatus) => {
    const success = await updateAppointmentStatusAction(id, newStatus);
    if (success) {
      showToast(`Appointment status updated to ${newStatus}`);
      loadData();
    } else {
      showToast("Failed to update status", "error");
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await confirmDialog({
      title: "Delete Appointment",
      message: "Are you sure you want to permanently delete this appointment? This will instantly free up slot capacity.",
      danger: true,
      confirmText: "Delete Permanently"
    });
    if (confirmed) {
      const success = await deleteAppointmentAction(id);
      if (success) {
        showToast("Appointment deleted successfully");
        setSelectedIds(prev => { const n = new Set(prev); n.delete(id); return n; });
        loadData();
      } else {
        showToast("Failed to delete appointment", "error");
      }
    }
  };

  // Bulk Actions
  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = (visibleIds: string[]) => {
    if (selectedIds.size === visibleIds.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(visibleIds));
  };

  const handleBulkStatus = async (status: AppointmentStatus) => {
    if (!selectedIds.size) return;
    const confirmed = await confirmDialog({
      title: "Bulk Update",
      message: `Are you sure you want to mark ${selectedIds.size} appointments as ${status}?`,
      confirmText: "Update All"
    });
    if (confirmed) {
      const success = await bulkUpdateStatusAction(Array.from(selectedIds), status);
      if (success) {
        showToast(`${selectedIds.size} appointments updated`);
        setSelectedIds(new Set());
        loadData();
      } else {
        showToast("Failed to update appointments", "error");
      }
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedIds.size) return;
    const confirmed = await confirmDialog({
      title: "Bulk Delete",
      message: `Are you sure you want to permanently delete ${selectedIds.size} appointments?`,
      danger: true,
      confirmText: "Delete All"
    });
    if (confirmed) {
      const success = await bulkDeleteAppointmentsAction(Array.from(selectedIds));
      if (success) {
        showToast(`${selectedIds.size} appointments deleted`);
        setSelectedIds(new Set());
        loadData();
      } else {
        showToast("Failed to delete appointments", "error");
      }
    }
  };



  const getLocalDateStr = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Derived Data & Filtering
  const filteredAppointments = useMemo(() => {
    if (!data?.appointments) return [];
    
    let filtered = [...data.appointments];

    const today = new Date();
    const todayStr = getLocalDateStr(today);
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = getLocalDateStr(tomorrow);

    // Search
    if (debouncedSearch) {
      const lower = debouncedSearch.toLowerCase();
      filtered = filtered.filter((a: Appointment & { patient?: Patient }) => 
        a.patient?.fullName.toLowerCase().includes(lower) ||
        a.patient?.email.toLowerCase().includes(lower) ||
        a.patient?.phone.includes(lower) ||
        a.patient?.medicalCondition?.toLowerCase().includes(lower) ||
        a.id.toLowerCase().includes(lower)
      );
    }

    // Status Filter
    if (filterStatus !== "All") {
      filtered = filtered.filter((a: Appointment) => a.status === filterStatus);
    }

    // Date Filter
    if (filterDate === "Today") {
      filtered = filtered.filter((a: Appointment) => a.date === todayStr);
    } else if (filterDate === "Tomorrow") {
      filtered = filtered.filter((a: Appointment) => a.date === tomorrowStr);
    }

    // Sorting
    if (sortOrder === "Newest") {
      filtered.sort((a, b) => new Date(`${b.date}T${b.startTime}`).getTime() - new Date(`${a.date}T${a.startTime}`).getTime());
    } else {
      filtered.sort((a, b) => new Date(`${a.date}T${a.startTime}`).getTime() - new Date(`${b.date}T${b.startTime}`).getTime());
    }

    return filtered;
  }, [data, debouncedSearch, filterStatus, filterDate, sortOrder]);

  const handleExportCSV = () => {
    if (!filteredAppointments.length) return;
    const headers = ["Appointment ID", "Patient Name", "Phone", "Email", "Condition", "Date", "Start Time", "End Time", "Status"];
    const rows = filteredAppointments.map(a => [
      a.id,
      a.patient?.fullName || "N/A",
      a.patient?.phone || "N/A",
      a.patient?.email || "N/A",
      a.patient?.medicalCondition || "General",
      a.date,
      a.startTime,
      a.endTime,
      a.status
    ]);
    
    const escapeCsv = (val: string | number | undefined | null) => {
      if (val === null || val === undefined) return '""';
      const s = String(val).replace(/"/g, '""');
      return `"${s}"`;
    };
    
    const csvContent = [
      headers.map(escapeCsv).join(","), 
      ...rows.map(row => row.map(escapeCsv).join(","))
    ].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `appointments_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  // Analytics Math
  const today = getLocalDateStr(new Date());
  const todaysAppointments = data.appointments.filter((a: Appointment) => a.date === today);
  const activePatientsCount = data.patients.filter((p: Patient) => p.status && ['Consultation Scheduled', 'Consultation Completed', 'Active Program', 'Follow-up Due'].includes(p.status)).length;
  const noShowCount = data.appointments.filter((a: Appointment) => a.status === 'No Show').length;
  const completedCount = data.appointments.filter((a: Appointment) => a.status === 'Completed').length;
  const upcomingCount = data.appointments.filter((a: Appointment) => ['Booked', 'Confirmed'].includes(a.status)).length;
  const cancelledCount = data.appointments.filter((a: Appointment) => a.status === 'Cancelled').length;
  const rescheduledCount = data.appointments.filter((a: Appointment) => a.status === 'Rescheduled').length;
  const followUpsDueCount = data.appointments.filter((a: Appointment) => a.status === 'Follow-up Scheduled').length;
  
  // Revenue logic (Sprint 2.5.3)
  const todaysRevenue = todaysAppointments
    .filter((a: Appointment) => a.paymentStatus === 'Paid')
    .reduce((sum: number, a: Appointment) => sum + (a.packagePrice || 0), 0);
    
  const totalRevenue = data.appointments
    .filter((a: Appointment) => a.paymentStatus === 'Paid')
    .reduce((sum: number, a: Appointment) => sum + (a.packagePrice || 0), 0)
    - data.appointments
    .filter((a: Appointment) => a.paymentStatus === 'Refunded')
    .reduce((sum: number, a: Appointment) => sum + (a.packagePrice || 0), 0);
    
  const outstandingPayments = data.appointments
    .filter((a: Appointment) => a.paymentStatus === 'Pending')
    .reduce((sum: number, a: Appointment) => sum + (a.packagePrice || 0), 0);
  
  const visibleIds = filteredAppointments.map(a => a.id);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold font-[var(--font-heading)] text-dark mb-1">Dashboard Overview</h2>
          <p className="text-text-light text-sm">Welcome back. Here is what&apos;s happening in your practice today.</p>
        </div>
        <button onClick={loadData} className="w-10 h-10 bg-white border border-gray-200 rounded-2xl flex items-center justify-center hover:bg-gray-50 text-text transition-all shadow-sm active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2" aria-label="Refresh data">
          <i className="bi bi-arrow-clockwise"></i>
        </button>
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
        {/* Row 1 */}
        <div onClick={() => setFilterDate("Today")} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] cursor-pointer hover:border-primary/30 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgb(0,0,0,0.06)] transition-all duration-200">
          <h4 className="text-xs text-text-muted font-bold tracking-wide uppercase mb-1">Today&apos;s Appointments</h4>
          <p className="text-2xl font-bold text-dark font-[var(--font-heading)]"><AnimatedNumber value={todaysAppointments.length} /></p>
        </div>
        <div onClick={() => { setFilterDate("All"); setFilterStatus("Booked"); }} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] cursor-pointer hover:border-primary/30 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgb(0,0,0,0.06)] transition-all duration-200">
          <h4 className="text-xs text-text-muted font-bold tracking-wide uppercase mb-1">Upcoming</h4>
          <p className="text-2xl font-bold text-dark font-[var(--font-heading)]"><AnimatedNumber value={upcomingCount} /></p>
        </div>
        <div onClick={() => { setFilterDate("All"); setFilterStatus("Completed"); }} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] cursor-pointer hover:border-primary/30 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgb(0,0,0,0.06)] transition-all duration-200">
          <h4 className="text-xs text-text-muted font-bold tracking-wide uppercase mb-1">Completed</h4>
          <p className="text-2xl font-bold text-blue-600 font-[var(--font-heading)]"><AnimatedNumber value={completedCount} /></p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
          <h4 className="text-xs text-text-muted font-bold tracking-wide uppercase mb-1">Active Patients</h4>
          <p className="text-2xl font-bold text-dark font-[var(--font-heading)]"><AnimatedNumber value={activePatientsCount} /></p>
        </div>
        {/* Row 2 */}
        <div onClick={() => { setFilterDate("All"); setFilterStatus("Cancelled"); }} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] cursor-pointer hover:border-primary/30 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgb(0,0,0,0.06)] transition-all duration-200">
          <h4 className="text-xs text-text-muted font-bold tracking-wide uppercase mb-1">Cancelled</h4>
          <p className="text-2xl font-bold text-rose-600 font-[var(--font-heading)]"><AnimatedNumber value={cancelledCount} /></p>
        </div>
        <div onClick={() => { setFilterDate("All"); setFilterStatus("No Show"); }} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] cursor-pointer hover:border-primary/30 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgb(0,0,0,0.06)] transition-all duration-200">
          <h4 className="text-xs text-text-muted font-bold tracking-wide uppercase mb-1">No Shows</h4>
          <p className="text-2xl font-bold text-gray-600 font-[var(--font-heading)]"><AnimatedNumber value={noShowCount} /></p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
          <h4 className="text-xs text-text-muted font-bold tracking-wide uppercase mb-1">Today&apos;s Revenue</h4>
          <p className="text-2xl font-bold text-emerald-600 font-[var(--font-heading)]"><AnimatedNumber value={todaysRevenue} prefix="₹" /></p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
          <h4 className="text-xs text-text-muted font-bold tracking-wide uppercase mb-1">Total Revenue</h4>
          <p className="text-2xl font-bold text-emerald-600 font-[var(--font-heading)]"><AnimatedNumber value={totalRevenue} prefix="₹" /></p>
        </div>
        {/* Row 3 */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
          <h4 className="text-xs text-text-muted font-bold tracking-wide uppercase mb-1">Outstanding</h4>
          <p className="text-2xl font-bold text-rose-600 font-[var(--font-heading)]"><AnimatedNumber value={outstandingPayments} prefix="₹" /></p>
        </div>
        <div onClick={() => { setFilterDate("All"); setFilterStatus("Follow-up Scheduled"); }} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] cursor-pointer hover:border-primary/30 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgb(0,0,0,0.06)] transition-all duration-200">
          <h4 className="text-xs text-text-muted font-bold tracking-wide uppercase mb-1">Follow-ups Due</h4>
          <p className="text-2xl font-bold text-amber-600 font-[var(--font-heading)]"><AnimatedNumber value={followUpsDueCount} /></p>
        </div>
        <div onClick={() => { setFilterDate("All"); setFilterStatus("Rescheduled"); }} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] cursor-pointer hover:border-primary/30 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgb(0,0,0,0.06)] transition-all duration-200">
          <h4 className="text-xs text-text-muted font-bold tracking-wide uppercase mb-1">Rescheduled</h4>
          <p className="text-2xl font-bold text-gray-600 font-[var(--font-heading)]"><AnimatedNumber value={rescheduledCount} /></p>
        </div>
        <div onClick={() => { setFilterDate("All"); setFilterStatus("All"); setSearchTerm(""); }} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] cursor-pointer hover:border-primary/30 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgb(0,0,0,0.06)] transition-all duration-200">
          <h4 className="text-xs text-text-muted font-bold tracking-wide uppercase mb-1">Total Appointments</h4>
          <p className="text-2xl font-bold text-dark font-[var(--font-heading)]"><AnimatedNumber value={data.appointments.length} /></p>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white border border-gray-100 rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
        
        {/* Toolbar */}
        <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <i className="bi bi-search absolute left-4 top-1/2 -translate-y-1/2 text-text-muted text-sm"></i>
              <input 
                ref={searchInputRef}
                type="text" 
                placeholder="Search... (⌘/)" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-48 pl-10 pr-8 py-2 rounded-xl border border-gray-200 focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 text-sm shadow-sm outline-none transition-all"
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label="Clear search"
                >
                  <i className="bi bi-x-circle-fill text-sm"></i>
                </button>
              )}
            </div>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="py-2 px-3 rounded-xl border border-gray-200 text-sm outline-none bg-white max-w-[160px]">
              <option value="All">All Status</option>
              <option value="Booked">Booked</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Consultation Started">Consultation Started</option>
              <option value="Consultation Completed">Consultation Completed</option>
              <option value="Diet Plan Uploaded">Diet Plan Uploaded</option>
              <option value="Diet Plan Delivered">Diet Plan Delivered</option>
              <option value="Follow-up Scheduled">Follow-up Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Rescheduled">Rescheduled</option>
              <option value="No Show">No Show</option>
            </select>
            <select value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="py-2 px-3 rounded-xl border border-gray-200 text-sm outline-none bg-white">
              <option value="All">All Dates</option>
              <option value="Today">Today</option>
              <option value="Tomorrow">Tomorrow</option>
            </select>
            <select value={sortOrder} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSortOrder(e.target.value as "Newest" | "Oldest")} className="py-2 px-3 rounded-xl border border-gray-200 text-sm outline-none bg-white">
              <option value="Newest">Newest First</option>
              <option value="Oldest">Oldest First</option>
            </select>
            <button onClick={handleExportCSV} className="py-2 px-4 bg-dark text-white rounded-xl text-sm font-medium hover:bg-primary transition-colors flex items-center gap-2 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2">
              <i className="bi bi-download"></i> Export
            </button>
          </div>

          <AnimatePresence>
            {selectedIds.size > 0 && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-xl border border-primary/20"
              >
                <span className="text-sm font-bold text-primary mr-2">{selectedIds.size} Selected</span>
                <button onClick={() => handleBulkStatus('Completed')} className="px-3 py-1.5 bg-white text-blue-600 rounded-lg text-xs font-bold shadow-sm border border-gray-200 hover:bg-gray-50">Complete</button>
                <button onClick={() => handleBulkStatus('Cancelled')} className="px-3 py-1.5 bg-white text-yellow-600 rounded-lg text-xs font-bold shadow-sm border border-gray-200 hover:bg-gray-50">Cancel</button>
                <button onClick={handleBulkDelete} className="px-3 py-1.5 bg-white text-rose-600 rounded-lg text-xs font-bold shadow-sm border border-gray-200 hover:bg-gray-50 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none">Delete</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Active Filters */}
        {(searchTerm || filterStatus !== "All" || filterDate !== "All") && (
          <div className="px-6 py-3 border-b border-gray-100 bg-white flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-gray-500 uppercase mr-2">Active Filters:</span>
            {searchTerm && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
                Search: {searchTerm}
                <button onClick={() => setSearchTerm("")} className="hover:text-rose-500"><i className="bi bi-x-circle-fill"></i></button>
              </span>
            )}
            {filterStatus !== "All" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
                Status: {filterStatus}
                <button onClick={() => setFilterStatus("All")} className="hover:text-rose-500"><i className="bi bi-x-circle-fill"></i></button>
              </span>
            )}
            {filterDate !== "All" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
                Date: {filterDate}
                <button onClick={() => setFilterDate("All")} className="hover:text-rose-500"><i className="bi bi-x-circle-fill"></i></button>
              </span>
            )}
            <button onClick={() => { setSearchTerm(""); setFilterStatus("All"); setFilterDate("All"); }} className="text-xs font-bold text-primary hover:text-primary-dark ml-2">
              Clear All
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 text-text-muted text-xs font-bold uppercase tracking-wider bg-white sticky top-0 z-[1]">
                <th className="p-5 pl-8 w-10">
                  <input type="checkbox" className="rounded border-gray-300 text-primary focus:ring-primary"
                         checked={selectedIds.size > 0 && selectedIds.size === visibleIds.length}
                         onChange={() => toggleAll(visibleIds)} />
                </th>
                <th className="p-5">Patient & Contact</th>
                <th className="p-5">Schedule</th>
                <th className="p-5">Consultation Type</th>
                <th className="p-5">Status</th>
                <th className="p-5 pr-8 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 bg-white">
              <AnimatePresence>
                {filteredAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <EmptyState
                        icon="bi-calendar-x"
                        title="No Appointments Found"
                        description={searchTerm || filterStatus !== 'All' || filterDate !== 'All' ? 'Try adjusting your search or filters to find what you\'re looking for.' : 'When patients book appointments, they\'ll appear here.'}
                        action={searchTerm || filterStatus !== 'All' || filterDate !== 'All' ? { label: 'Clear Filters', onClick: () => { setSearchTerm(''); setFilterStatus('All'); setFilterDate('All'); } } : { label: 'View Calendar', href: '/admin/calendar' }}
                        compact
                      />
                    </td>
                  </tr>
                ) : (
                  filteredAppointments.map((app: Appointment & { patient?: Patient }) => (
                    <motion.tr 
                      key={app.id} 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="hover:bg-gray-50/80 transition-colors group"
                    >
                      <td className="p-5 pl-8">
                         <input type="checkbox" className="rounded border-gray-300 text-primary focus:ring-primary"
                                checked={selectedIds.has(app.id)}
                                onChange={() => toggleSelection(app.id)} />
                      </td>
                      <td className="p-5">
                        <div className="font-bold text-dark text-sm mb-1">{app.patient?.fullName}</div>
                        <div className="text-xs text-text-muted flex items-center gap-2"><i className="bi bi-envelope"></i> {app.patient?.email}</div>
                        <div className="text-xs text-text-muted flex items-center gap-2"><i className="bi bi-telephone"></i> {app.patient?.phone}</div>
                      </td>
                      <td className="p-5">
                        <div className="font-bold text-dark text-sm flex items-center gap-2">
                          <i className="bi bi-calendar-event text-primary"></i>
                          {new Date(app.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric'})}
                        </div>
                        <div className="text-xs font-medium text-text-muted mt-1 ml-6 bg-gray-100 inline-block px-2 py-0.5 rounded">
                          {app.startTime} - {app.endTime}
                        </div>
                      </td>
                      <td className="p-5">
                        <span className="text-xs font-bold bg-primary/5 text-primary px-3 py-1.5 rounded-lg border border-primary/10 inline-block">
                          {app.patient?.medicalCondition || "General Consultation"}
                        </span>
                        <div className="text-xs text-text-light mt-2 font-mono tracking-wide">{app.id}</div>
                      </td>
                      <td className="p-5">
                        <StatusBadge status={app.status} size="md" />
                      </td>
                      <td className="p-5 pr-8 text-right">
                        <div className="flex justify-end gap-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                          
                          <Link href={`/admin/appointments/${app.id}`} className="w-9 h-9 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 flex items-center justify-center transition-colors active:scale-[0.93]" title="View Details" aria-label="View appointment details">
                            <i className="bi bi-eye text-lg"></i>
                          </Link>

                          {app.status !== 'Completed' && app.status !== 'Cancelled' && (
                            <>
                              <button onClick={() => handleStatusChange(app.id, "Completed")} className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center transition-colors active:scale-[0.93]" title="Mark Completed" aria-label="Mark as completed">
                                <i className="bi bi-check2-all text-lg"></i>
                              </button>
                              {app.status !== 'No Show' && (
                                <button onClick={() => handleStatusChange(app.id, "No Show")} className="w-9 h-9 rounded-xl bg-gray-50 text-gray-600 hover:bg-gray-100 flex items-center justify-center transition-colors ml-1 active:scale-[0.93]" title="Mark No Show" aria-label="Mark as no show">
                                  <i className="bi bi-person-x text-lg"></i>
                                </button>
                              )}
                            </>
                          )}
                          
                          <button 
                            onClick={() => handleDelete(app.id)}
                            className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center transition-colors ml-1 active:scale-[0.93]"
                            title="Hard Delete"
                            aria-label="Delete appointment"
                          >
                            <i className="bi bi-trash3 text-lg"></i>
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
