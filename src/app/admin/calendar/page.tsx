"use client";

import { useEffect, useState } from "react";
import { fetchMonthStatus, fetchAvailability } from "@/app/actions/booking";
import { GeneratedSlot } from "@/lib/scheduling";
import { CalendarSkeleton } from "@/components/Admin/UI/Skeletons";
import EmptyState from "@/components/Admin/UI/EmptyState";
import { motion, AnimatePresence } from "framer-motion";

export default function MonthlyCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [monthStatus, setMonthStatus] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  
  // Sidebar State
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [daySlots, setDaySlots] = useState<GeneratedSlot[]>([]);

  const loadMonthData = async (date: Date) => {
    setIsLoading(true);
    const data = await fetchMonthStatus(date.getFullYear(), date.getMonth());
    setMonthStatus(data);
    setIsLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadMonthData(currentDate);
  }, [currentDate]);

  const handleDayClick = async (dateStr: string, status: string) => {
    if (status === 'UNAVAILABLE' || status === 'HOLIDAY') return; // Don't fetch past or holidays
    
    setSelectedDate(dateStr);
    setSlotsLoading(true);
    const slots = await fetchAvailability(dateStr);
    setDaySlots(slots);
    setSlotsLoading(false);
  };

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const firstDay = getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());
  const blanks = Array.from({ length: firstDay }, (_, i) => i);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const getDayStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return 'bg-green-100 hover:bg-green-200 text-green-700 border-green-200 cursor-pointer';
      case 'PARTIAL': return 'bg-yellow-100 hover:bg-yellow-200 text-yellow-700 border-yellow-200 cursor-pointer';
      case 'FULL': return 'bg-rose-100 hover:bg-rose-200 text-rose-700 border-rose-200 cursor-pointer';
      case 'HOLIDAY': return 'bg-gray-800 text-white border-gray-700 opacity-50 cursor-not-allowed';
      case 'UNAVAILABLE': return 'bg-gray-50 text-gray-400 border-gray-100 cursor-not-allowed';
      default: return 'bg-white border-gray-100 hover:bg-gray-50';
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-auto lg:h-[calc(100vh-120px)] gap-6">
      {/* Calendar View */}
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className={`flex-1 flex flex-col bg-white border border-gray-100 rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden transition-all duration-300 ${selectedDate ? 'lg:max-w-[70%]' : 'max-w-full'}`}>
        
        <div className="p-6 sm:px-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-2xl font-bold font-[var(--font-heading)] text-dark">Schedule Overview</h2>
            <p className="text-text-light text-sm">Visual mapping of your availability.</p>
          </div>
          
          <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-2xl border border-gray-200 shadow-sm">
            <button onClick={prevMonth} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-gray-100 transition-colors active:scale-[0.95] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none" aria-label="Previous month"><i className="bi bi-chevron-left"></i></button>
            <span className="font-bold text-dark min-w-[120px] text-center">
              {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </span>
            <button onClick={nextMonth} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-gray-100 transition-colors active:scale-[0.95] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none" aria-label="Next month"><i className="bi bi-chevron-right"></i></button>
          </div>
        </div>

        <div className="flex-1 p-6 sm:p-8">
          {/* Legend */}
          <div className="flex gap-4 mb-6 text-xs font-bold uppercase tracking-wider text-text-muted">
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-green-500"></div> Available</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-yellow-400"></div> Partially Booked</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-rose-500"></div> Fully Booked</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-gray-800"></div> Blocked/Holiday</div>
          </div>

          <div className="grid grid-cols-7 gap-2 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="text-center font-bold text-xs uppercase text-text-muted py-2">{d}</div>
            ))}
          </div>

          {isLoading ? (
            <CalendarSkeleton />
          ) : (
            <div className="grid grid-cols-7 gap-2 sm:gap-3 auto-rows-fr h-[60vh] lg:h-[60vh]">
              {blanks.map(b => (
                <div key={`blank-${b}`} className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/50"></div>
              ))}
              
              {days.map(d => {
                const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                const status = monthStatus[dateStr] || 'UNAVAILABLE';
                
                return (
                  <div 
                    key={d} 
                    onClick={() => handleDayClick(dateStr, status)}
                    className={`rounded-2xl border p-2 flex flex-col justify-between transition-all group ${getDayStatusColor(status)} ${selectedDate === dateStr ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                  >
                    <span className="font-bold text-sm ml-1 mt-1">{d}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-60 text-right mr-1 mb-1 hidden sm:block">
                      {status === 'PARTIAL' ? 'Booked' : status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>

      {/* Sidebar Details */}
      <AnimatePresence>
        {selectedDate && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }} 
            exit={{ opacity: 0, x: 20 }}
            className="w-full lg:w-[30%] bg-white border border-gray-100 rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col h-[500px] lg:h-auto"
          >
            <div className="p-6 bg-gray-50/50 border-b border-gray-100 flex justify-between items-start">
              <div>
                <h3 className="text-xl font-bold font-[var(--font-heading)] text-dark">
                  {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </h3>
                <p className="text-xs text-text-muted mt-1">Slot Availability Breakdown</p>
              </div>
              <button onClick={() => setSelectedDate(null)} className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50 text-text active:scale-[0.95]" aria-label="Close sidebar">
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {slotsLoading ? (
                 <div className="flex justify-center p-8"><div className="w-6 h-6 border-4 border-gray-200 border-t-primary rounded-full animate-spin"></div></div>
              ) : daySlots.length === 0 ? (
                <EmptyState
                  icon="bi-calendar-x"
                  title="No Slots"
                  description="No slots generated for this day."
                  compact
                />
              ) : (
                daySlots.map((slot, i) => (
                  <div key={i} className={`p-4 rounded-2xl border ${slot.status === 'LUNCH' ? 'bg-gray-100 border-gray-200' : slot.status === 'UNAVAILABLE' ? 'bg-rose-50 border-rose-100' : 'bg-white border-gray-100 shadow-sm'}`}>
                    <div className="flex justify-between items-center mb-2">
                      <div className="font-bold text-dark text-sm flex items-center gap-2">
                        <i className={`bi ${slot.status === 'LUNCH' ? 'bi-cup-hot text-gray-500' : 'bi-clock text-primary'}`}></i>
                        {slot.startTime} - {slot.endTime}
                      </div>
                      <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${
                        slot.status === 'LUNCH' ? 'bg-gray-200 text-gray-700' : 
                        slot.status === 'AVAILABLE' ? 'bg-green-100 text-green-700' : 
                        slot.status === 'FULL' ? 'bg-rose-100 text-rose-700' : 
                        'bg-rose-100 text-rose-700'
                      }`}>
                        {slot.status}
                      </span>
                    </div>
                    {slot.status !== 'LUNCH' && slot.status !== 'UNAVAILABLE' && (
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-text-light">Capacity:</span>
                        <span className="font-bold text-dark">{slot.bookedCount} / {slot.totalCapacity} Booked</span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
