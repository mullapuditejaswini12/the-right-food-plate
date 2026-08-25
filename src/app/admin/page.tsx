/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { fetchDashboardData, updateAppointmentStatusAction, deleteAppointmentAction, bulkUpdateStatusAction, bulkDeleteAppointmentsAction } from "@/app/actions/booking";
import { AppointmentStatus, Patient, Appointment } from "@/lib/db";
import { useAdminUI } from "@/components/Admin/UI/AdminUIContext";
import StatusBadge from "@/components/Admin/UI/StatusBadge";
import { DashboardSkeleton } from "@/components/Admin/UI/Skeletons";
import EmptyState from "@/components/Admin/UI/EmptyState";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { config } from "@/lib/config";

// New Dashboard Components
import TodayAgenda from "@/components/Admin/Dashboard/TodayAgenda";
import ProductivityMetrics from "@/components/Admin/Dashboard/ProductivityMetrics";
import RecentActivityFeed from "@/components/Admin/Dashboard/RecentActivityFeed";
import UpcomingFollowUps from "@/components/Admin/Dashboard/UpcomingFollowUps";
import QuickPatientPreview from "@/components/Admin/Dashboard/QuickPatientPreview";
import RowContextMenu from "@/components/Admin/Dashboard/RowContextMenu";

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const { showToast, confirmDialog } = useAdminUI();

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [filterDate, setFilterDate] = useState<string>("All");
  const [filterPackage, setFilterPackage] = useState<string>("All");
  const [filterPayment, setFilterPayment] = useState<string>("All");
  const [sortOrder, setSortOrder] = useState<"Newest" | "Oldest">("Newest");

  // Bulk Actions
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  // Search debounce
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  // Workspace Memory Load
  useEffect(() => {
    const mem = sessionStorage.getItem("admin_workspace_memory");
    if (mem) {
      try {
        const p = JSON.parse(mem);
        if (p.filterStatus) setFilterStatus(p.filterStatus);
        if (p.filterDate) setFilterDate(p.filterDate);
        if (p.filterPackage) setFilterPackage(p.filterPackage);
        if (p.filterPayment) setFilterPayment(p.filterPayment);
        if (p.sortOrder) setSortOrder(p.sortOrder);
      } catch (e) {}
    }
  }, []);

  // Workspace Memory Save
  useEffect(() => {
    if (!isLoading) {
      sessionStorage.setItem("admin_workspace_memory", JSON.stringify({ filterStatus, filterDate, filterPackage, filterPayment, sortOrder }));
    }
  }, [filterStatus, filterDate, filterPackage, filterPayment, sortOrder, isLoading]);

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
    loadData();
    const handleFocus = () => loadData();
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, []);

  const handleStatusChange = async (id: string, newStatus: AppointmentStatus) => {
    const result = await updateAppointmentStatusAction(id, newStatus);
    if (result && typeof result === 'object' && 'success' in result) {
      if (result.success) {
        showToast(`Appointment status updated to ${newStatus}`);
        loadData();
      } else {
        showToast(result.error || "Failed to update status", "error");
      }
    } else if (result) {
      // Legacy boolean return handling just in case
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
      message: `Are you sure you want to mark ${selectedIds.size} selected appointments as ${status}?`,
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
      message: `Are you sure you want to permanently delete ${selectedIds.size} selected appointments? This action cannot be undone.`,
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

  const handleUIStub = (actionName: string) => {
    showToast(`Coming soon: ${actionName}`);
    setSelectedIds(new Set());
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
        a.id.toLowerCase().includes(lower) ||
        a.packageName?.toLowerCase().includes(lower) ||
        a.consultationType?.toLowerCase().includes(lower)
      );
    }

    // Status Filter
    if (filterStatus !== "All") {
      filtered = filtered.filter((a: Appointment) => a.status === filterStatus);
    }
    
    if (filterPackage !== "All") {
      filtered = filtered.filter((a: Appointment) => a.packageName === filterPackage || a.consultationType === filterPackage);
    }
    
    if (filterPayment !== "All") {
      filtered = filtered.filter((a: Appointment) => a.paymentStatus === filterPayment);
    }

    // Date Filter
    if (filterDate === "Today") {
      filtered = filtered.filter((a: Appointment) => a.date === todayStr);
    } else if (filterDate === "Tomorrow") {
      filtered = filtered.filter((a: Appointment) => a.date === tomorrowStr);
    } else if (filterDate === "This Week") {
      const end = new Date(today);
      end.setDate(end.getDate() + 7);
      const endStr = getLocalDateStr(end);
      filtered = filtered.filter((a: Appointment) => a.date >= todayStr && a.date <= endStr);
    } else if (filterDate === "Upcoming") {
      filtered = filtered.filter((a: Appointment) => a.date >= todayStr);
    } else if (filterDate === "Past") {
      filtered = filtered.filter((a: Appointment) => a.date < todayStr);
    }

    // Sorting
    if (sortOrder === "Newest") {
      filtered.sort((a, b) => new Date(`${b.date}T${b.startTime}`).getTime() - new Date(`${a.date}T${a.startTime}`).getTime());
    } else {
      filtered.sort((a, b) => new Date(`${a.date}T${a.startTime}`).getTime() - new Date(`${b.date}T${b.startTime}`).getTime());
    }

    return filtered;
  }, [data, debouncedSearch, filterStatus, filterDate, filterPackage, filterPayment, sortOrder]);

  const handleExportCSV = (apptsToExport = filteredAppointments) => {
    if (!apptsToExport.length) return;
    const headers = ["Appointment ID", "Patient Name", "Phone", "Email", "Condition", "Package", "Date", "Start Time", "End Time", "Status", "Payment Status"];
    const rows = apptsToExport.map((a: any) => [
      a.id,
      a.patient?.fullName || "N/A",
      a.patient?.phone || "N/A",
      a.patient?.email || "N/A",
      a.patient?.medicalCondition || "General",
      a.packageName || a.consultationType,
      a.date,
      a.startTime,
      a.endTime,
      a.status,
      a.paymentStatus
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
    showToast("Export successful!");
    setSelectedIds(new Set());
  };
  
  const handleExportSelected = () => {
    if (!selectedIds.size) return;
    const selected = filteredAppointments.filter(a => selectedIds.has(a.id));
    handleExportCSV(selected);
  };

  const setFilterState = ({ date, status, payment }: { date?: string, status?: string, payment?: string }) => {
    if (date !== undefined) setFilterDate(date);
    if (status !== undefined) setFilterStatus(status);
    if (payment !== undefined) setFilterPayment(payment);
    // Scroll to table smoothly
    document.getElementById('table-toolbar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const todayStr = getLocalDateStr(new Date());
  const todaysAppointments = data.appointments.filter((a: Appointment) => a.date === todayStr);
  const visibleIds = filteredAppointments.map(a => a.id);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 pb-10">
      
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold font-[var(--font-heading)] text-dark mb-1">Dashboard</h2>
          <p className="text-text-light text-sm">Welcome back. Here is your daily workspace.</p>
        </div>
        <button onClick={loadData} className="w-10 h-10 bg-white border border-gray-200 rounded-2xl flex items-center justify-center hover:bg-gray-50 text-text transition-all shadow-sm active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 outline-none" aria-label="Refresh data">
          <i className="bi bi-arrow-clockwise text-lg"></i>
        </button>
      </div>

      {/* Top Section: Agenda (Left 1/3) & Metrics/Activity (Right 2/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Agenda */}
        <div className="lg:col-span-1 h-full">
          <TodayAgenda 
            appointments={todaysAppointments} 
            onComplete={(id) => handleStatusChange(id, 'Completed')} 
            onOpenPatient={(id) => window.location.href = `/admin/patients/${id}`}
          />
        </div>
        
        {/* Right: Metrics & Feed */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <ProductivityMetrics 
            todaysAppointments={todaysAppointments} 
            allAppointments={data.appointments} 
            payments={data.payments}
            onFilterClick={setFilterState} 
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
            <RecentActivityFeed patients={data.patients} appointments={data.appointments} />
            <UpcomingFollowUps appointments={data.appointments} />
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white border border-gray-100 rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden" id="table-toolbar">
        
        {/* Toolbar */}
        <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <i className="bi bi-search absolute left-4 top-1/2 -translate-y-1/2 text-text-muted text-sm"></i>
              <input 
                ref={searchInputRef}
                type="text" 
                placeholder="Search patients, ID... (⌘/)" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-56 pl-10 pr-8 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 text-sm shadow-sm outline-none transition-all"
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
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="py-2.5 px-3 rounded-xl border border-gray-200 text-sm font-medium text-dark outline-none bg-white min-w-[130px]">
              <option value="All">All Status</option>
              <option value="Booked">Booked</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Consultation Completed">Consultation Completed</option>
              <option value="Follow-up Scheduled">Follow-up Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
              <option value="No Show">No Show</option>
            </select>
            <select value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="py-2.5 px-3 rounded-xl border border-gray-200 text-sm font-medium text-dark outline-none bg-white min-w-[120px]">
              <option value="All">All Dates</option>
              <option value="Today">Today</option>
              <option value="Tomorrow">Tomorrow</option>
              <option value="This Week">This Week</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Past">Past</option>
            </select>
            <select value={filterPayment} onChange={(e) => setFilterPayment(e.target.value)} className="py-2.5 px-3 rounded-xl border border-gray-200 text-sm font-medium text-dark outline-none bg-white min-w-[120px]">
              <option value="All">Any Payment</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Refunded">Refunded</option>
            </select>
            <button onClick={() => handleExportCSV()} className="py-2.5 px-4 bg-dark text-white rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors flex items-center gap-2 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 outline-none ml-auto xl:ml-0">
              <i className="bi bi-download"></i> Export All
            </button>
          </div>

          <AnimatePresence>
            {selectedIds.size > 0 && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-wrap items-center gap-2 bg-primary/10 px-4 py-2.5 rounded-xl border border-primary/20 w-full xl:w-auto"
              >
                <span className="text-sm font-bold text-primary mr-1 whitespace-nowrap">{selectedIds.size} Selected</span>
                <button onClick={() => handleBulkStatus('Completed')} className="px-3 py-1.5 bg-white text-blue-600 rounded-lg text-xs font-bold shadow-sm border border-gray-200 hover:bg-gray-50 active:scale-[0.97] transition-all">Complete</button>
                <button onClick={() => handleBulkStatus('Cancelled')} className="px-3 py-1.5 bg-white text-amber-600 rounded-lg text-xs font-bold shadow-sm border border-gray-200 hover:bg-gray-50 active:scale-[0.97] transition-all">Cancel</button>
                <button onClick={() => handleExportSelected()} className="px-3 py-1.5 bg-white text-dark rounded-lg text-xs font-bold shadow-sm border border-gray-200 hover:bg-gray-50 active:scale-[0.97] transition-all">Export</button>
                
                <div className="relative group">
                  <button className="px-3 py-1.5 bg-white text-dark rounded-lg text-xs font-bold shadow-sm border border-gray-200 hover:bg-gray-50 flex items-center gap-1 active:scale-[0.97] transition-all">
                    More <i className="bi bi-chevron-down text-[10px]"></i>
                  </button>
                  <div className="absolute top-full left-0 mt-1 w-40 bg-white border border-gray-100 rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                    <button onClick={() => handleUIStub('Assign Dietitian')} className="w-full text-left px-4 py-2 text-xs font-medium text-dark hover:bg-gray-50">Assign Dietitian</button>
                    <button onClick={() => handleUIStub('Assign Tag')} className="w-full text-left px-4 py-2 text-xs font-medium text-dark hover:bg-gray-50">Assign Tag</button>
                    <button onClick={() => handleUIStub('Generate Follow-up')} className="w-full text-left px-4 py-2 text-xs font-medium text-dark hover:bg-gray-50">Generate Follow-up</button>
                  </div>
                </div>

                <button onClick={handleBulkDelete} className="px-3 py-1.5 bg-white text-rose-600 rounded-lg text-xs font-bold shadow-sm border border-gray-200 hover:bg-gray-50 active:scale-[0.97] transition-all ml-auto">Delete</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Active Filters */}
        {(searchTerm || filterStatus !== "All" || filterDate !== "All" || filterPackage !== "All" || filterPayment !== "All") && (
          <div className="px-6 py-3 border-b border-gray-100 bg-white flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-gray-500 uppercase mr-1">Active Filters:</span>
            {searchTerm && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-700 text-xs font-bold rounded-full">
                Search: {searchTerm}
                <button onClick={() => setSearchTerm("")} className="hover:text-rose-500"><i className="bi bi-x-circle-fill"></i></button>
              </span>
            )}
            {filterStatus !== "All" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-700 text-xs font-bold rounded-full">
                Status: {filterStatus}
                <button onClick={() => setFilterStatus("All")} className="hover:text-rose-500"><i className="bi bi-x-circle-fill"></i></button>
              </span>
            )}
            {filterDate !== "All" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-700 text-xs font-bold rounded-full">
                Date: {filterDate}
                <button onClick={() => setFilterDate("All")} className="hover:text-rose-500"><i className="bi bi-x-circle-fill"></i></button>
              </span>
            )}
            {filterPayment !== "All" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-700 text-xs font-bold rounded-full">
                Payment: {filterPayment}
                <button onClick={() => setFilterPayment("All")} className="hover:text-rose-500"><i className="bi bi-x-circle-fill"></i></button>
              </span>
            )}
            <button onClick={() => { setSearchTerm(""); setFilterStatus("All"); setFilterDate("All"); setFilterPackage("All"); setFilterPayment("All"); }} className="text-xs font-bold text-primary hover:text-primary-dark ml-2">
              Clear All
            </button>
          </div>
        )}

        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 text-text-muted text-[11px] font-bold uppercase tracking-wider bg-white sticky top-0 z-[1]">
                <th className="p-5 pl-6 w-10">
                  <input type="checkbox" className="rounded border-gray-300 text-primary focus:ring-primary shadow-sm"
                         checked={selectedIds.size > 0 && selectedIds.size === visibleIds.length}
                         onChange={() => toggleAll(visibleIds)} />
                </th>
                <th className="p-5">Patient & Contact</th>
                <th className="p-5">
                  <button 
                    onClick={() => setSortOrder(prev => prev === "Newest" ? "Oldest" : "Newest")}
                    className="flex items-center gap-1.5 uppercase font-bold text-text-muted hover:text-dark transition-colors outline-none"
                  >
                    Schedule 
                    <i className={`bi ${sortOrder === "Newest" ? 'bi-arrow-down' : 'bi-arrow-up'} text-[14px]`}></i>
                  </button>
                </th>
                <th className="p-5">Package & Details</th>
                <th className="p-5">Status</th>
                <th className="p-5 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 bg-white">
              <AnimatePresence>
                {filteredAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12">
                      <EmptyState
                        icon="bi-funnel"
                        title="No results found"
                        description="Try adjusting your search or filters to find what you're looking for."
                        action={{ label: 'Clear Filters', onClick: () => { setSearchTerm(''); setFilterStatus('All'); setFilterDate('All'); setFilterPayment('All'); } }}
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
                      <td className="p-5 pl-6 align-top pt-6">
                         <input type="checkbox" className="rounded border-gray-300 text-primary focus:ring-primary shadow-sm mt-0.5"
                                checked={selectedIds.has(app.id)}
                                onChange={() => toggleSelection(app.id)} />
                      </td>
                      <td className="p-5 align-top pt-5">
                        <QuickPatientPreview patient={app.patient as Patient} latestAppointment={app}>
                          <div className="font-bold text-dark text-sm mb-1 group-hover:text-primary transition-colors cursor-pointer flex items-center gap-2">
                            {app.patient?.fullName || "Unknown Patient"}
                            {!app.patient?.age && <i className="bi bi-stars text-amber-500 text-[10px]" title="New Patient"></i>}
                          </div>
                        </QuickPatientPreview>
                        <div className="text-xs text-text-muted flex items-center gap-2 mb-1.5 mt-2">
                          <i className="bi bi-envelope w-3 text-center"></i> 
                          <span className="truncate max-w-[160px]">{app.patient?.email || 'N/A'}</span>
                        </div>
                        <div className="text-xs text-text-muted flex items-center gap-2">
                          <i className="bi bi-telephone w-3 text-center"></i> 
                          {app.patient?.phone}
                        </div>
                        {/* Quick Contact Row */}
                        {app.patient?.phone && (
                          <div className="flex gap-1.5 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <a href={`https://wa.me/${app.patient.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="w-6 h-6 rounded-md bg-[#E8F5EE] text-emerald-600 flex items-center justify-center hover:bg-emerald-100" title="WhatsApp">
                              <i className="bi bi-whatsapp text-[10px]"></i>
                            </a>
                            <a href={`tel:${app.patient.phone}`} className="w-6 h-6 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100" title="Call">
                              <i className="bi bi-telephone-fill text-[10px]"></i>
                            </a>
                            <button onClick={() => { navigator.clipboard.writeText(app.patient!.phone); showToast('Phone copied!'); }} className="w-6 h-6 rounded-md bg-gray-100 text-gray-500 flex items-center justify-center hover:bg-gray-200" title="Copy Phone">
                              <i className="bi bi-copy text-[10px]"></i>
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="p-5 align-top pt-5">
                        <div className="font-bold text-dark text-sm flex items-center gap-2 mb-2">
                          <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shadow-sm">
                            <i className="bi bi-calendar-event text-[11px]"></i>
                          </div>
                          {new Date(app.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric'})}
                        </div>
                        <div className="text-xs font-bold text-text-muted bg-gray-100 inline-block px-2.5 py-1 rounded-md font-mono">
                          {app.startTime} - {app.endTime}
                        </div>
                      </td>
                      <td className="p-5 align-top pt-5">
                        <div className="text-sm font-bold text-dark mb-1">
                          {app.packageName || app.consultationType}
                        </div>
                        <div className="text-xs text-text-light mb-2">
                          Goal: {app.patient?.medicalCondition || "General"}
                        </div>
                        {app.paymentStatus === 'Pending' ? (
                          <span className="text-[10px] font-bold bg-rose-50 text-rose-600 px-2 py-0.5 rounded-full border border-rose-100 inline-flex items-center gap-1"><i className="bi bi-clock-history"></i> Payment Pending</span>
                        ) : app.paymentStatus === 'Paid' ? (
                          <span className="text-[10px] font-bold bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full border border-emerald-100 inline-flex items-center gap-1"><i className="bi bi-check-circle-fill"></i> Paid</span>
                        ) : null}
                      </td>
                      <td className="p-5 align-top pt-5">
                        <StatusBadge status={app.status} size="md" />
                      </td>
                      <td className="p-5 pr-6 text-right align-top pt-5">
                        <RowContextMenu 
                          appointmentId={app.id} 
                          patientId={app.patientId} 
                          status={app.status} 
                          onStatusChange={handleStatusChange} 
                          onDelete={handleDelete} 
                        />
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
