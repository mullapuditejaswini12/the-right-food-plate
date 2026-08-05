"use client";

import { useEffect, useState } from "react";
import { 
  fetchDashboardData, 
  saveSettingsAction, 
  addOverrideAction, 
  removeOverrideAction,
  updateOverrideStatusAction,
  fetchMonthStatus,
  fetchAvailability
} from "@/app/actions/booking";
import { Settings, ScheduleOverride, WorkingDay } from "@/lib/db";
import { GeneratedSlot } from "@/lib/scheduling";
import { motion, AnimatePresence } from "framer-motion";
import { useAdminUI } from "@/components/Admin/UI/AdminUIContext";
import { FormSkeleton } from "@/components/Admin/UI/Skeletons";
import EmptyState from "@/components/Admin/UI/EmptyState";

export default function AvailabilityManagerPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [overrides, setOverrides] = useState<ScheduleOverride[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("schedule");
  const { showToast, confirmDialog } = useAdminUI();

  // Tab: Schedule State
  const [workingDays, setWorkingDays] = useState<Record<number, WorkingDay>>({});
  const [lunchEnabled, setLunchEnabled] = useState(false);
  const [lunchStart, setLunchStart] = useState("");
  const [lunchEnd, setLunchEnd] = useState("");

  // Tab: Vacation State
  const [vacStartDate, setVacStartDate] = useState("");
  const [vacEndDate, setVacEndDate] = useState("");
  const [vacReason, setVacReason] = useState("");
  const [vacNotes, setVacNotes] = useState("");

  // Tab: Holiday State
  const [holDate, setHolDate] = useState("");
  const [holReason, setHolReason] = useState("");

  // Tab: Blocks
  const [blockDate, setBlockDate] = useState("");
  const [blockSlots, setBlockSlots] = useState<GeneratedSlot[]>([]);
  const [isFetchingSlots, setIsFetchingSlots] = useState(false);
  const [blockReason, setBlockReason] = useState("");

  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date());
  const [monthStatus, setMonthStatus] = useState<Record<string, string>>({});

  const loadCalendar = async (year: number, month: number) => {
    const statuses = await fetchMonthStatus(year, month);
    setMonthStatus(statuses);
  };

  const loadData = async () => {
    setIsLoading(true);
    const data = await fetchDashboardData();
    if (data.settings) {
      setSettings(data.settings);
      setWorkingDays(data.settings.workingDays);
      setLunchEnabled(data.settings.lunchBreakEnabled);
      setLunchStart(data.settings.lunchStartTime);
      setLunchEnd(data.settings.lunchEndTime);
    }
    setOverrides(data.overrides);
    
    // Load calendar
    loadCalendar(currentDate.getFullYear(), currentDate.getMonth());
    setIsLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Working Schedule Handlers ---
  const handleToggleDay = (dayIndex: number) => {
    setWorkingDays(prev => ({
      ...prev,
      [dayIndex]: { ...prev[dayIndex], enabled: !prev[dayIndex].enabled }
    }));
  };

  const handleTimeChange = (dayIndex: number, field: 'startTime' | 'endTime', value: string) => {
    setWorkingDays(prev => ({
      ...prev,
      [dayIndex]: { ...prev[dayIndex], [field]: value }
    }));
  };

  const saveWorkingSchedule = async () => {
    await saveSettingsAction({
      workingDays,
      lunchBreakEnabled: lunchEnabled,
      lunchStartTime: lunchStart,
      lunchEndTime: lunchEnd
    });
    showToast("Working schedule updated successfully!", "success");
    loadData();
  };

  // --- Overrides Handlers ---
  const saveVacation = async () => {
    if (!vacStartDate || !vacEndDate || !vacReason) return;
    await addOverrideAction({
      type: 'VACATION',
      startDate: vacStartDate,
      endDate: vacEndDate,
      reason: vacReason,
      notes: vacNotes,
      status: 'Active',
      createdAt: new Date().toISOString()
    });
    setVacStartDate(""); setVacEndDate(""); setVacReason(""); setVacNotes("");
    showToast("Vacation added successfully.", "success");
    loadData();
  };

  const saveHoliday = async () => {
    if (!holDate || !holReason) return;
    await addOverrideAction({
      type: 'HOLIDAY',
      startDate: holDate,
      reason: holReason,
      status: 'Active',
      createdAt: new Date().toISOString()
    });
    setHolDate(""); setHolReason("");
    showToast("Holiday added successfully.", "success");
    loadData();
  };

  // --- Blocks Handler ---
  const handleBlockDateChange = async (date: string) => {
    setBlockDate(date);
    if (date) {
      setIsFetchingSlots(true);
      const slots = await fetchAvailability(date);
      setBlockSlots(slots);
      setIsFetchingSlots(false);
    } else {
      setBlockSlots([]);
    }
  };

  const blockSpecificSlot = async (slotStart: string, slotEnd: string) => {
    if (!blockDate || !blockReason) {
      showToast("Please enter a reason before blocking.", "error");
      return;
    }
    await addOverrideAction({
      type: 'SINGLE_SLOT',
      startDate: blockDate,
      startTime: slotStart,
      endTime: slotEnd,
      reason: blockReason,
      status: 'Active',
      createdAt: new Date().toISOString()
    });
    handleBlockDateChange(blockDate);
    loadData();
  };

  const blockFullDay = async () => {
    if (!blockDate || !blockReason) return;
    await addOverrideAction({
      type: 'SINGLE_DAY',
      startDate: blockDate,
      reason: blockReason,
      status: 'Active',
      createdAt: new Date().toISOString()
    });
    handleBlockDateChange(blockDate);
    loadData();
  };

  const deleteOverride = async (id: string) => {
    const confirmed = await confirmDialog({
      title: "Remove Block",
      message: "Are you sure you want to completely remove this block?",
      danger: true,
      confirmText: "Remove Block",
    });
    if (confirmed) {
      await removeOverrideAction(id);
      if (blockDate) handleBlockDateChange(blockDate);
      loadData();
    }
  };

  const toggleOverrideStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'Active' ? 'Cancelled' : 'Active';
    await updateOverrideStatusAction(id, newStatus);
    loadData();
  };

  // --- Render Helpers ---
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  if (isLoading || !settings) {
    return <FormSkeleton />;
  }

  const activeVacations = overrides.filter(o => o.type === 'VACATION');
  const activeHolidays = overrides.filter(o => o.type === 'HOLIDAY' || o.type === 'SINGLE_DAY');
  const activeBlocks = overrides.filter(o => o.type === 'SINGLE_SLOT');

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 pb-20">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold font-[var(--font-heading)] text-dark mb-1">Availability Manager</h2>
        <p className="text-text-light text-sm">Control working days, holidays, vacations, and block off specific time slots.</p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-gray-100 scrollbar-hide">
        {[
          { id: 'schedule', label: 'Working Schedule', icon: 'bi-clock' },
          { id: 'vacations', label: 'Vacations', icon: 'bi-airplane' },
          { id: 'holidays', label: 'Holidays', icon: 'bi-brightness-high' },
          { id: 'blocks', label: 'Slot Blocks', icon: 'bi-slash-circle' },
          { id: 'calendar', label: 'Calendar Preview', icon: 'bi-calendar3' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-3 rounded-t-xl font-bold text-sm whitespace-nowrap transition-all border-b-2 ${
              activeTab === tab.id 
                ? 'text-primary border-primary bg-primary/5' 
                : 'text-text-muted border-transparent hover:text-dark hover:bg-gray-50'
            }`}
          >
            <i className={`bi ${tab.icon} mr-2`}></i> {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.2 }}
        >

          {/* TAB 1: SCHEDULE */}
          {activeTab === 'schedule' && (
            <div className="space-y-6 max-w-4xl">
              <div className="bg-white p-6 sm:p-8 rounded-[32px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
                <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] mb-6 border-b border-gray-50 pb-4">
                  Working Days & Hours
                </h3>
                
                <div className="space-y-4 mb-8">
                  {[1, 2, 3, 4, 5, 6, 0].map(dayIndex => (
                    <div key={dayIndex} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${workingDays[dayIndex].enabled ? 'bg-white border-gray-200 shadow-sm' : 'bg-gray-50/50 border-gray-100 opacity-60'}`}>
                      <div className="flex items-center gap-4 w-40">
                        <input type="checkbox" checked={workingDays[dayIndex].enabled} onChange={() => handleToggleDay(dayIndex)} className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary" />
                        <span className="font-bold text-dark">{dayNames[dayIndex]}</span>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <input type="time" disabled={!workingDays[dayIndex].enabled} value={workingDays[dayIndex].startTime} onChange={e => handleTimeChange(dayIndex, 'startTime', e.target.value)} className="p-2 border border-gray-200 rounded-xl text-sm" />
                        <span className="text-text-muted">to</span>
                        <input type="time" disabled={!workingDays[dayIndex].enabled} value={workingDays[dayIndex].endTime} onChange={e => handleTimeChange(dayIndex, 'endTime', e.target.value)} className="p-2 border border-gray-200 rounded-xl text-sm" />
                      </div>
                    </div>
                  ))}
                </div>

                <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] mb-6 border-b border-gray-50 pb-4">
                  Lunch Break Settings
                </h3>
                
                <div className="flex items-center gap-6 mb-8">
                  <div className="flex items-center gap-3">
                    <input type="checkbox" checked={lunchEnabled} onChange={e => setLunchEnabled(e.target.checked)} id="lunchToggle" className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary" />
                    <label htmlFor="lunchToggle" className="font-bold text-dark">Enable Lunch Break</label>
                  </div>
                  {lunchEnabled && (
                    <div className="flex items-center gap-4">
                      <input type="time" value={lunchStart} onChange={e => setLunchStart(e.target.value)} className="p-2 border border-gray-200 rounded-xl text-sm" />
                      <span className="text-text-muted">to</span>
                      <input type="time" value={lunchEnd} onChange={e => setLunchEnd(e.target.value)} className="p-2 border border-gray-200 rounded-xl text-sm" />
                    </div>
                  )}
                </div>

                <div className="pt-6 border-t border-gray-100 flex justify-end">
                  <button onClick={saveWorkingSchedule} className="px-8 py-3 bg-primary text-white rounded-xl font-bold shadow hover:bg-primary-dark transition-colors active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2">
                    Save Schedule
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VACATIONS */}
          {activeTab === 'vacations' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 bg-white p-6 rounded-[32px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] h-fit hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
                <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] mb-6">Add Vacation</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-text-muted uppercase mb-1">Start Date</label>
                    <input type="date" value={vacStartDate} onChange={e => setVacStartDate(e.target.value)} className="w-full p-3 rounded-xl border border-gray-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-muted uppercase mb-1">End Date (Inclusive)</label>
                    <input type="date" value={vacEndDate} onChange={e => setVacEndDate(e.target.value)} className="w-full p-3 rounded-xl border border-gray-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-muted uppercase mb-1">Reason</label>
                    <input type="text" placeholder="e.g. Winter Break" value={vacReason} onChange={e => setVacReason(e.target.value)} className="w-full p-3 rounded-xl border border-gray-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-muted uppercase mb-1">Internal Notes</label>
                    <textarea value={vacNotes} onChange={e => setVacNotes(e.target.value)} className="w-full p-3 rounded-xl border border-gray-200 h-24 resize-none" />
                  </div>
                  <button onClick={saveVacation} disabled={!vacStartDate || !vacEndDate || !vacReason} className="w-full py-3 bg-dark text-white rounded-xl font-bold hover:bg-primary transition-colors disabled:opacity-50 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2">
                    Save Vacation
                  </button>
                </div>
              </div>

              <div className="lg:col-span-2 bg-white p-6 rounded-[32px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
                <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] mb-6">Vacation History</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-gray-100 text-xs font-bold text-text-muted uppercase">
                        <th className="py-4">Dates</th>
                        <th className="py-4">Reason</th>
                        <th className="py-4">Status</th>
                        <th className="py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {activeVacations.map(v => (
                        <tr key={v.id}>
                          <td className="py-4 font-bold text-dark">{v.startDate} to {v.endDate}</td>
                          <td className="py-4 text-text">{v.reason}</td>
                          <td className="py-4">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${v.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                              {v.status || 'Active'}
                            </span>
                          </td>
                          <td className="py-4 text-right">
                            <button onClick={() => toggleOverrideStatus(v.id, v.status || 'Active')} className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-sm rounded-lg mr-2 font-medium">
                              {v.status === 'Active' ? 'Disable' : 'Enable'}
                            </button>
                            <button onClick={() => deleteOverride(v.id)} className="px-3 py-1 bg-rose-50 text-rose-600 hover:bg-rose-100 text-sm rounded-lg font-medium">Delete</button>
                          </td>
                        </tr>
                      ))}
                      {activeVacations.length === 0 && (
                        <tr><td colSpan={4}>
                          <EmptyState
                            icon="bi-airplane"
                            title="No Vacations configured"
                            description="You have no upcoming vacations scheduled."
                            compact
                          />
                        </td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: HOLIDAYS */}
          {activeTab === 'holidays' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 bg-white p-6 rounded-[32px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] h-fit hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
                <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] mb-6">Add Holiday</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-text-muted uppercase mb-1">Holiday Date</label>
                    <input type="date" value={holDate} onChange={e => setHolDate(e.target.value)} className="w-full p-3 rounded-xl border border-gray-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-muted uppercase mb-1">Holiday Name</label>
                    <input type="text" placeholder="e.g. Independence Day" value={holReason} onChange={e => setHolReason(e.target.value)} className="w-full p-3 rounded-xl border border-gray-200" />
                  </div>
                  <button onClick={saveHoliday} disabled={!holDate || !holReason} className="w-full py-3 bg-dark text-white rounded-xl font-bold hover:bg-primary transition-colors disabled:opacity-50 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2">
                    Add Holiday
                  </button>
                </div>
              </div>

              <div className="lg:col-span-2 bg-white p-6 rounded-[32px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
                <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] mb-6">Holiday List</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-gray-100 text-xs font-bold text-text-muted uppercase">
                        <th className="py-4">Date</th>
                        <th className="py-4">Holiday Name</th>
                        <th className="py-4">Status</th>
                        <th className="py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {activeHolidays.map(v => (
                        <tr key={v.id}>
                          <td className="py-4 font-bold text-dark">{v.startDate}</td>
                          <td className="py-4 text-text">{v.reason}</td>
                          <td className="py-4">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${v.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                              {v.status || 'Active'}
                            </span>
                          </td>
                          <td className="py-4 text-right">
                            <button onClick={() => toggleOverrideStatus(v.id, v.status || 'Active')} className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-sm rounded-lg mr-2 font-medium">
                              {v.status === 'Active' ? 'Disable' : 'Enable'}
                            </button>
                            <button onClick={() => deleteOverride(v.id)} className="px-3 py-1 bg-rose-50 text-rose-600 hover:bg-rose-100 text-sm rounded-lg font-medium">Delete</button>
                          </td>
                        </tr>
                      ))}
                      {activeHolidays.length === 0 && (
                        <tr><td colSpan={4}>
                          <EmptyState
                            icon="bi-brightness-high"
                            title="No Holidays configured"
                            description="You have no upcoming holidays scheduled."
                            compact
                          />
                        </td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: BLOCKS */}
          {activeTab === 'blocks' && (
            <div className="bg-white p-6 sm:p-8 rounded-[32px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] max-w-4xl hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
              <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] mb-2">Granular Block Manager</h3>
              <p className="text-sm text-text-light mb-8">Block out specific time slots or an entire single day without creating a holiday.</p>

              <div className="mb-6">
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Select Date to Manage</label>
                <input type="date" value={blockDate} onChange={e => handleBlockDateChange(e.target.value)} className="w-full sm:w-64 p-3 rounded-xl border border-gray-200" />
              </div>

              {blockDate && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-text-muted uppercase mb-2">Block Reason (Required)</label>
                    <input type="text" placeholder="e.g. Private Meeting, Doctor out early" value={blockReason} onChange={e => setBlockReason(e.target.value)} className="w-full p-3 rounded-xl border border-gray-200" />
                  </div>

                  <div className="flex gap-4 items-center">
                    <button onClick={blockFullDay} className="px-6 py-3 bg-dark text-white rounded-xl font-bold hover:bg-primary transition-colors active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2">
                      Block Entire Day
                    </button>
                    <span className="text-text-muted text-sm italic">or click a slot below</span>
                  </div>

                  {isFetchingSlots ? (
                    <div className="text-center py-4 text-sm text-text-muted">Loading slots...</div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-4">
                      {blockSlots.map((slot, idx) => {
                        const isLunch = slot.status === 'LUNCH';
                        const isBlocked = slot.isBlocked;
                        const blockRecord = activeBlocks.find(b => b.startDate === blockDate && b.startTime === slot.startTime);
                        
                        return (
                          <div key={idx} className="relative group">
                            <button
                              disabled={isLunch}
                              onClick={() => {
                                if (isBlocked && blockRecord) {
                                  deleteOverride(blockRecord.id);
                                } else {
                                  blockSpecificSlot(slot.startTime, slot.endTime);
                                }
                              }}
                              className={`w-full p-3 rounded-xl border text-sm font-bold flex flex-col items-center justify-center h-20 transition-all ${
                                isLunch ? 'bg-gray-50 border-gray-100 text-gray-400 opacity-60 cursor-not-allowed' :
                                isBlocked ? 'bg-rose-50 border-rose-200 text-rose-700 shadow-inner' :
                                'bg-white border-gray-200 text-dark hover:border-primary hover:shadow-md'
                              }`}
                            >
                              <span>{slot.startTime}</span>
                              <span className="text-[10px] font-medium uppercase tracking-wide opacity-80 mt-1">
                                {isLunch ? 'Lunch' : isBlocked ? 'Blocked' : 'Block Slot'}
                              </span>
                            </button>
                            {isBlocked && (
                              <div className="absolute -top-2 -right-2 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md">
                                <i className="bi bi-x"></i>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: CALENDAR PREVIEW */}
          {activeTab === 'calendar' && (
            <div className="bg-white p-6 sm:p-8 rounded-[32px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] max-w-4xl hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
              <div className="flex justify-between items-center mb-6 border-b border-gray-50 pb-4">
                <h3 className="text-xl font-bold text-dark font-[var(--font-heading)]">Interactive Calendar Preview</h3>
                <div className="flex gap-2">
                  <button onClick={() => {
                    const d = new Date(currentDate); d.setMonth(d.getMonth() - 1);
                    setCurrentDate(d); loadCalendar(d.getFullYear(), d.getMonth());
                  }} className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full hover:bg-gray-200"><i className="bi bi-chevron-left"></i></button>
                  <button onClick={() => {
                    const d = new Date(currentDate); d.setMonth(d.getMonth() + 1);
                    setCurrentDate(d); loadCalendar(d.getFullYear(), d.getMonth());
                  }} className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full hover:bg-gray-200"><i className="bi bi-chevron-right"></i></button>
                </div>
              </div>
              
              <div className="text-center font-bold text-dark text-lg mb-4">
                {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
              </div>

              <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center mb-2">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                  <div key={day} className="text-xs font-bold text-gray-400 uppercase">{day}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 sm:gap-2">
                {Array.from({ length: new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay() }).map((_, i) => (
                  <div key={`empty-${i}`} className="p-2"></div>
                ))}
                
                {Array.from({ length: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate() }).map((_, i) => {
                  const day = i + 1;
                  const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const status = monthStatus[dateStr] || 'UNAVAILABLE';
                  
                  let colorClass = 'bg-gray-50 border-gray-100 text-gray-400';
                  if (status === 'AVAILABLE') colorClass = 'bg-primary/10 border-primary/20 text-primary hover:bg-primary hover:text-white';
                  if (status === 'PARTIAL') colorClass = 'bg-yellow-100 border-yellow-200 text-yellow-700 hover:bg-yellow-200';
                  if (status === 'FULL') colorClass = 'bg-rose-100 border-rose-200 text-rose-700';
                  if (status === 'HOLIDAY') colorClass = 'bg-slate-200 border-slate-300 text-slate-700';

                  return (
                    <button 
                      key={day}
                      className={`aspect-square p-1 sm:p-2 flex items-center justify-center rounded-xl border text-sm font-bold transition-colors shadow-sm ${colorClass}`}
                      title={`${dateStr} - ${status}`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap justify-center gap-4 mt-8 pt-6 border-t border-gray-50">
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-primary rounded-full"></div><span className="text-xs text-text">Available</span></div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-yellow-400 rounded-full"></div><span className="text-xs text-text">Partial</span></div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-rose-500 rounded-full"></div><span className="text-xs text-text">Full</span></div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-slate-300 rounded-full"></div><span className="text-xs text-text">Holiday / Vacation / Disabled</span></div>
              </div>
            </div>
          )}

        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
