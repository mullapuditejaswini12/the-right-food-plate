"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useBooking } from "./BookingContext";
import { fetchMonthStatus } from "@/app/actions/booking";

export default function Step1DateSelection() {
  const { selectedDate, setSelectedDate, setCurrentStep, setIsOpen } = useBooking();
  const [currentMonth, setCurrentMonth] = useState(selectedDate || new Date());
  const footerRef = useRef<HTMLDivElement>(null);
  
  // Maps date string (YYYY-MM-DD) to status ('AVAILABLE', 'PARTIAL', 'FULL', 'UNAVAILABLE', 'HOLIDAY')
  const [availabilityMap, setAvailabilityMap] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadAvailability = async () => {
      setIsLoading(true);
      const data = await fetchMonthStatus(currentMonth.getFullYear(), currentMonth.getMonth());
      setAvailabilityMap(data);
      setIsLoading(false);
    };
    loadAvailability();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentMonth.getFullYear(), currentMonth.getMonth()]);

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDay = getFirstDayOfMonth(currentMonth);
  const blanks = Array.from({ length: firstDay }, (_, i) => i);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const prevMonth = () => {
    const today = new Date();
    const prev = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1);
    if (prev.getMonth() >= today.getMonth() || prev.getFullYear() > today.getFullYear()) {
      setCurrentMonth(prev);
    }
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleDateSelect = (day: number) => {
    const dateObj = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const status = availabilityMap[dateStr];
    
    if (status && status !== 'UNAVAILABLE' && status !== 'HOLIDAY' && status !== 'FULL') {
      setSelectedDate(dateObj);
      // Auto-scroll to footer so Next button is visible
      setTimeout(() => {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        footerRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
      }, 100);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col h-full"
    >
      <div className="text-center mb-8">
        <span className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-[10px] font-bold mb-3 uppercase tracking-wider">Step 1 of 6</span>
        <h3 className="text-2xl font-bold text-dark font-[var(--font-heading)] mb-2">Select Date</h3>
        <p className="text-text-light text-sm">Choose a convenient date for your consultation.</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-md mx-auto">
          {/* Calendar Header */}
          <div className="flex justify-between items-center mb-6">
            <button 
              onClick={prevMonth}
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 text-dark transition-colors"
            >
              <i className="bi bi-chevron-left"></i>
            </button>
            <h4 className="font-bold text-lg text-dark">
              {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h4>
            <button 
              onClick={nextMonth}
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 text-dark transition-colors"
            >
              <i className="bi bi-chevron-right"></i>
            </button>
          </div>

          {/* Days of Week */}
          <div className="grid grid-cols-7 gap-2 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="text-center text-xs font-bold text-text-muted uppercase tracking-wider">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          {isLoading ? (
             <div className="flex h-48 items-center justify-center">
               <div className="w-8 h-8 border-4 border-gray-200 border-t-primary rounded-full animate-spin"></div>
             </div>
          ) : (
            <div className="grid grid-cols-7 gap-2">
              {blanks.map((b) => (
                <div key={`blank-${b}`} className="aspect-square"></div>
              ))}
              {days.map((d) => {
                const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                const status = availabilityMap[dateStr] || 'UNAVAILABLE';
                
                const isSelected = selectedDate?.getDate() === d && selectedDate?.getMonth() === currentMonth.getMonth();
                
                const isDisabled = status === 'UNAVAILABLE' || status === 'HOLIDAY' || status === 'FULL';
                
                let btnClass = "w-full aspect-square rounded-2xl flex flex-col items-center justify-center text-sm font-semibold transition-all relative border ";
                
                if (isSelected) {
                  btnClass += "bg-primary text-white border-primary shadow-lg shadow-primary/30";
                } else if (isDisabled) {
                  btnClass += "bg-gray-50 text-gray-400 border-transparent cursor-not-allowed";
                } else if (status === 'PARTIAL') {
                  btnClass += "bg-white text-dark border-gray-100 hover:border-yellow-400 hover:bg-yellow-50 cursor-pointer";
                } else {
                  btnClass += "bg-white text-dark border-gray-100 hover:border-primary hover:bg-primary/5 cursor-pointer";
                }

                return (
                  <button
                    key={d}
                    disabled={isDisabled}
                    onClick={() => handleDateSelect(d)}
                    className={btnClass}
                  >
                    {d}
                    {status === 'PARTIAL' && !isSelected && (
                      <div className="absolute bottom-1.5 w-1.5 h-1.5 rounded-full bg-yellow-400"></div>
                    )}
                    {status === 'AVAILABLE' && !isSelected && (
                      <div className="absolute bottom-1.5 w-1.5 h-1.5 rounded-full bg-green-400"></div>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Legend */}
          <div className="mt-8 flex justify-center gap-6 text-xs font-medium text-text-light mb-4">
            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-400"></div> Available</div>
            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-yellow-400"></div> Fast Filling</div>
            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-gray-300"></div> Unavailable</div>
          </div>
        </div>
      </div>

      <div ref={footerRef} className="mt-6 flex justify-between items-center border-t border-gray-100 pt-6">
        <button
          onClick={() => setIsOpen(false)}
          className="text-text-light hover:text-dark font-medium transition-colors flex items-center gap-2"
        >
          <i className="bi bi-x-lg"></i> Cancel
        </button>
        <button
          onClick={() => setCurrentStep(2)}
          disabled={!selectedDate}
          className="px-8 py-3 bg-dark text-white rounded-full font-medium hover:bg-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg hover:shadow-xl"
        >
          Next Step <i className="bi bi-arrow-right"></i>
        </button>
      </div>
    </motion.div>
  );
}
