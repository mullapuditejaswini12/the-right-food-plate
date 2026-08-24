/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { fetchDashboardData, saveSettingsAction, addOverrideAction, removeOverrideAction } from "@/app/actions/booking";
import { Settings, ScheduleOverride } from "@/lib/db";
import { motion } from "framer-motion";
import { useAdminUI } from "@/components/Admin/UI/AdminUIContext";
import { FormSkeleton } from "@/components/Admin/UI/Skeletons";

export default function AdminSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [overrides, setOverrides] = useState<ScheduleOverride[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { showToast } = useAdminUI();
  
  // New Override State
  const [overrideType, setOverrideType] = useState<'VACATION' | 'SINGLE_DAY'>('SINGLE_DAY');
  const [overrideStartDate, setOverrideStartDate] = useState("");
  const [overrideEndDate, setOverrideEndDate] = useState("");
  const [overrideReason, setOverrideReason] = useState("");

  const loadData = async () => {
    setIsLoading(true);
    const result = await fetchDashboardData();
    setSettings(result.settings);
    setOverrides(result.overrides || []);
    setIsLoading(false);
  };

  useEffect(() => {
     
    loadData();
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await saveSettingsAction(settings);
      showToast("Settings dynamically updated! Slot generation will now use these new rules.");
    } catch (error) {
      showToast("Failed to update settings.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddOverride = async () => {
    if (!overrideStartDate || !overrideReason) return;
    setIsSaving(true);
    await addOverrideAction({
      type: overrideType,
      startDate: overrideStartDate,
      endDate: overrideType === 'VACATION' ? overrideEndDate : undefined,
      reason: overrideReason
    });
    setOverrideStartDate("");
    setOverrideEndDate("");
    setOverrideReason("");
    await loadData();
    setIsSaving(false);
  };

  // New Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast("New passwords do not match", "error");
      return;
    }
    if (newPassword.length < 8) {
      showToast("New password must be at least 8 characters", "error");
      return;
    }
    setIsChangingPassword(true);
    try {
      const { changePasswordAction } = await import("@/app/actions/auth");
      const result = await changePasswordAction(currentPassword, newPassword);
      if (result.success) {
        showToast("Password updated successfully");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        showToast(result.error || "Failed to update password", "error");
      }
    } catch (error) {
      showToast("An error occurred", "error");
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleRemoveOverride = async (id: string) => {
    setIsSaving(true);
    await removeOverrideAction(id);
    await loadData();
    setIsSaving(false);
  };

  if (isLoading || !settings) {
    return <FormSkeleton />;
  }

  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold font-[var(--font-heading)] text-dark mb-1">Practice Settings</h2>
          <p className="text-text-light text-sm">Configure dynamic scheduling algorithms.</p>
        </div>
        <button 
          onClick={handleSave} 
          disabled={isSaving}
          className="px-6 py-3 bg-dark text-white rounded-2xl font-medium hover:bg-primary transition-colors flex items-center gap-2 shadow-lg disabled:opacity-50 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2"
        >
          {isSaving ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</> : <><i className="bi bi-floppy"></i> Save Configuration</>}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column */}
        <div className="space-y-8">
          
          {/* Slot Rules */}
          <div className="bg-white border border-gray-100 rounded-[32px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
            <h3 className="text-lg font-bold text-dark font-[var(--font-heading)] mb-6 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm"><i className="bi bi-sliders"></i></div>
              Slot Rules
            </h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-dark mb-2">Consultation Duration</label>
                <select 
                  value={settings.consultationDuration}
                  onChange={(e) => setSettings({...settings, consultationDuration: Number(e.target.value)})}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary outline-none transition-all"
                >
                  <option value={15}>15 Minutes</option>
                  <option value={20}>20 Minutes</option>
                  <option value={30}>30 Minutes</option>
                  <option value={45}>45 Minutes</option>
                  <option value={60}>60 Minutes</option>
                </select>
                <div className="text-xs text-text-muted mt-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <i className="bi bi-info-circle mr-1"></i> The system generates public <b>1-Hour Blocks</b> automatically.
                  <br/>Capacity is dynamically calculated as: <b>Floor(60 / Duration)</b>.
                  <br/>Example: A 20 min duration allows exactly 3 patients per hour.
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-dark mb-2">Booking Buffer (Lead Time)</label>
                <select 
                  value={settings.bookingBufferMinutes}
                  onChange={(e) => setSettings({...settings, bookingBufferMinutes: Number(e.target.value)})}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary outline-none transition-all"
                >
                  <option value={15}>15 Minutes Before</option>
                  <option value={30}>30 Minutes Before</option>
                  <option value={45}>45 Minutes Before</option>
                  <option value={60}>60 Minutes Before</option>
                  <option value={90}>90 Minutes Before</option>
                </select>
                <div className="text-xs text-text-muted mt-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <i className="bi bi-info-circle mr-1"></i> Prevents last-minute bookings. Slots starting within this timeframe will appear as unavailable.
                </div>
              </div>
            </div>
          </div>

          {/* Pricing Rules */}
          <div className="bg-white border border-gray-100 rounded-[32px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
            <h3 className="text-lg font-bold text-dark font-[var(--font-heading)] mb-6 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-green-50 text-green-600 flex items-center justify-center text-sm"><i className="bi bi-currency-rupee"></i></div>
              Pricing & Invoicing Rules
            </h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-dark mb-2">Personalized Plan Base Price (₹)</label>
                <input 
                  type="number"
                  value={settings.personalizedPlanBasePrice || 799}
                  onChange={(e) => setSettings({...settings, personalizedPlanBasePrice: Number(e.target.value)})}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-dark mb-2">Clinical Complexity Charge (₹)</label>
                <input 
                  type="number"
                  value={settings.clinicalComplexityCharge || 199}
                  onChange={(e) => setSettings({...settings, clinicalComplexityCharge: Number(e.target.value)})}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary outline-none transition-all"
                />
              </div>

              <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div>
                  <h4 className="font-bold text-dark text-sm">Consultation Credit</h4>
                  <p className="text-xs text-text-muted mt-1">Deduct previously paid consultation amount from final invoice.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={settings.consultationCreditEnabled ?? true} 
                    onChange={(e) => setSettings({...settings, consultationCreditEnabled: e.target.checked})} 
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            </div>
          </div>

          {/* Lunch Break */}
          <div className="bg-white border border-gray-100 rounded-[32px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-dark font-[var(--font-heading)] flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center text-sm"><i className="bi bi-cup-hot"></i></div>
                Lunch Break
              </h3>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={settings.lunchBreakEnabled} onChange={(e) => setSettings({...settings, lunchBreakEnabled: e.target.checked})} />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
            
            {settings.lunchBreakEnabled && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-text-muted mb-2 uppercase">Start Time</label>
                  <input type="time" value={settings.lunchStartTime} onChange={(e) => setSettings({...settings, lunchStartTime: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-muted mb-2 uppercase">End Time</label>
                  <input type="time" value={settings.lunchEndTime} onChange={(e) => setSettings({...settings, lunchEndTime: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none" />
                </div>
              </div>
            )}
          </div>

          {/* Schedule Overrides / Vacations */}
          <div className="bg-white border border-gray-100 rounded-[32px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
            <h3 className="text-lg font-bold text-dark font-[var(--font-heading)] mb-6 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-sm"><i className="bi bi-airplane"></i></div>
              Vacations & Holidays
            </h3>
            
            <div className="bg-gray-50 p-5 rounded-2xl border border-gray-200 mb-6 space-y-4">
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                  <input type="radio" name="otype" checked={overrideType === 'SINGLE_DAY'} onChange={() => setOverrideType('SINGLE_DAY')} /> Single Day
                </label>
                <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                  <input type="radio" name="otype" checked={overrideType === 'VACATION'} onChange={() => setOverrideType('VACATION')} /> Date Range
                </label>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-text-muted mb-1 uppercase">Start Date</label>
                  <input type="date" value={overrideStartDate} onChange={e => setOverrideStartDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border outline-none text-sm" />
                </div>
                {overrideType === 'VACATION' && (
                  <div>
                    <label className="block text-xs font-bold text-text-muted mb-1 uppercase">End Date</label>
                    <input type="date" value={overrideEndDate} onChange={e => setOverrideEndDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border outline-none text-sm" />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted mb-1 uppercase">Reason (e.g. Conference)</label>
                <input type="text" value={overrideReason} onChange={e => setOverrideReason(e.target.value)} className="w-full px-3 py-2 rounded-xl border outline-none text-sm" />
              </div>
              <button onClick={handleAddOverride} disabled={isSaving || !overrideStartDate || !overrideReason} className="w-full py-2 bg-dark text-white rounded-xl text-sm font-medium hover:bg-primary transition-colors disabled:opacity-50 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none">Add Block</button>
            </div>

            <div className="space-y-3">
              {overrides.length === 0 ? (
                <p className="text-sm text-text-light italic text-center">No upcoming holidays scheduled.</p>
              ) : (
                overrides.map(ov => (
                  <div key={ov.id} className="flex justify-between items-center p-4 rounded-xl border border-rose-100 bg-rose-50 text-sm">
                    <div>
                      <div className="font-bold text-rose-800">{ov.reason}</div>
                      <div className="text-rose-600 text-xs mt-0.5">
                        {new Date(ov.startDate).toLocaleDateString()} {ov.endDate ? `- ${new Date(ov.endDate).toLocaleDateString()}` : ''}
                      </div>
                    </div>
                    <button onClick={() => handleRemoveOverride(ov.id)} className="w-8 h-8 bg-white text-rose-500 rounded-full flex items-center justify-center hover:bg-rose-100">
                      <i className="bi bi-x-lg"></i>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Google Integrations */}
          <div className="bg-white border border-gray-100 rounded-[32px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
            <h3 className="text-lg font-bold text-dark font-[var(--font-heading)] mb-6 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm"><i className="bi bi-google"></i></div>
              Google Calendar & Email
            </h3>
            
            <p className="text-sm text-text-light mb-6">
              The clinic Google account synchronizes appointments, generates Google Meet links, and sends patient emails. 
              Manage authentication securely from the Admin Login page.
            </p>

            {settings.clinicGoogleRefreshToken ? (
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100 text-sm font-medium">
                <i className="bi bi-check-circle-fill"></i>
                Connected
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-600 rounded-lg border border-gray-200 text-sm font-medium">
                <i className="bi bi-dash-circle"></i>
                Not Connected
              </div>
            )}
          </div>

          {/* Change Password */}
          <div className="bg-white border border-gray-100 rounded-[32px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
            <h3 className="text-lg font-bold text-dark font-[var(--font-heading)] mb-6 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center text-sm"><i className="bi bi-shield-lock"></i></div>
              Change Admin Password
            </h3>
            
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-text-muted mb-1 uppercase">Current Password</label>
                <input 
                  type="password" 
                  value={currentPassword} 
                  onChange={e => setCurrentPassword(e.target.value)} 
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-text-muted mb-1 uppercase">New Password</label>
                  <input 
                    type="password" 
                    value={newPassword} 
                    onChange={e => setNewPassword(e.target.value)} 
                    required
                    minLength={8}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-muted mb-1 uppercase">Confirm Password</label>
                  <input 
                    type="password" 
                    value={confirmPassword} 
                    onChange={e => setConfirmPassword(e.target.value)} 
                    required
                    minLength={8}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none" 
                  />
                </div>
              </div>
              <button 
                type="submit" 
                disabled={isChangingPassword || !currentPassword || !newPassword || !confirmPassword} 
                className="w-full py-3 mt-2 bg-red-50 text-red-600 border border-red-100 hover:bg-red-600 hover:text-white rounded-xl text-sm font-bold transition-colors disabled:opacity-50"
              >
                {isChangingPassword ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
          
        </div>

        {/* Right Column (Working Days) */}
        <div className="bg-white border border-gray-100 rounded-[32px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] h-fit hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
          <h3 className="text-lg font-bold text-dark font-[var(--font-heading)] mb-6 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-green-50 text-green-600 flex items-center justify-center text-sm"><i className="bi bi-calendar-week"></i></div>
            Working Hours
          </h3>
          <p className="text-sm text-text-light mb-8">Define your standard operating hours per day. Disable a day to completely remove it from the booking calendar (e.g., Sundays).</p>
          
          <div className="space-y-4">
            {daysOfWeek.map((dayName, index) => {
              const day = settings.workingDays[index];
              return (
                <div key={index} className={`p-4 rounded-2xl border transition-all ${day.enabled ? 'border-primary/20 bg-primary/5' : 'border-gray-200 bg-gray-50 opacity-60'}`}>
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-bold text-dark">{dayName}</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={day.enabled} 
                        onChange={(e) => {
                          const newSettings = {...settings};
                          newSettings.workingDays[index].enabled = e.target.checked;
                          setSettings(newSettings);
                        }} 
                      />
                      <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>
                  
                  {day.enabled && (
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <input type="time" value={day.startTime}
                          onChange={(e) => {
                            const newSettings = {...settings};
                            newSettings.workingDays[index].startTime = e.target.value;
                            setSettings(newSettings);
                          }}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 outline-none focus:border-primary bg-white" 
                        />
                      </div>
                      <span className="text-text-muted text-xs font-bold">TO</span>
                      <div className="flex-1">
                        <input type="time" value={day.endTime}
                          onChange={(e) => {
                            const newSettings = {...settings};
                            newSettings.workingDays[index].endTime = e.target.value;
                            setSettings(newSettings);
                          }}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 outline-none focus:border-primary bg-white" 
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </motion.div>
  );
}
