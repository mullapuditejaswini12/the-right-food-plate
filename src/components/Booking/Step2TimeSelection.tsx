"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { useBooking } from "./BookingContext";
import { fetchAvailability } from "@/app/actions/booking";
import { GeneratedSlot } from "@/lib/scheduling";

export default function Step2TimeSelection() {
  const { selectedDate, selectedTimeSlot, setSelectedTimeSlot, setCurrentStep, patientData, selectedPackage } = useBooking();
  const [slots, setSlots] = useState<GeneratedSlot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const footerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadSlots = async () => {
      if (!selectedDate) return;
      setIsLoading(true);
      const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;
      const data = await fetchAvailability(dateStr);
      setSlots(data);
      setIsLoading(false);
    };
    loadSlots();
  }, [selectedDate]);

  const bookableSlots = slots.filter(s => s.status !== 'LUNCH' && s.status !== 'UNAVAILABLE');

  // Convert 24hr format (e.g. 09:00) to 12hr format (e.g. 9 AM) for the UI
  const formatHour = (time24: string) => {
    const [hStr] = time24.split(':');
    let h = parseInt(hStr, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    h = h ? h : 12; // 0 becomes 12
    return `${h} ${ampm}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col h-full"
    >
      <div className="text-center mb-6">
        <span className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-[10px] font-bold mb-3 uppercase tracking-wider">Step 2 of 6</span>
        <h3 className="text-2xl font-bold text-dark font-[var(--font-heading)] mb-2">Select Time</h3>
        <p className="text-text-light text-sm">When would you like to schedule your consultation?</p>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <div className="max-w-md mx-auto">
          {isLoading ? (
             <div className="flex h-48 items-center justify-center">
               <div className="w-8 h-8 border-4 border-gray-200 border-t-primary rounded-full animate-spin"></div>
             </div>
          ) : bookableSlots.length === 0 ? (
            <div className="text-center p-8 bg-gray-50 rounded-2xl border border-gray-100">
              <i className="bi bi-calendar-x text-3xl text-gray-400 mb-3 block"></i>
              <p className="text-text-muted">No appointments available for this date.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 pb-4">
              {bookableSlots.map((slot) => {
                const timeString = `${slot.startTime} - ${slot.endTime}`;
                const isSelected = selectedTimeSlot === timeString;
                const isFull = slot.status === 'FULL';
                
                return (
                  <button
                    key={timeString}
                    disabled={isFull}
                    onClick={() => {
                      setSelectedTimeSlot(timeString);
                      // Auto-scroll to footer so Next button is visible
                      setTimeout(() => {
                        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                        footerRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
                      }, 100);
                    }}
                    className={`
                      p-5 rounded-2xl border text-center transition-all relative overflow-hidden group
                      ${isSelected 
                        ? 'bg-primary border-primary shadow-[0_8px_20px_rgba(34,197,94,0.25)] text-white scale-105 z-10' 
                        : isFull
                          ? 'bg-gray-50 border-gray-100 opacity-50 cursor-not-allowed'
                          : 'bg-white border-gray-200 hover:border-primary hover:shadow-md cursor-pointer'
                      }
                    `}
                  >
                    <div className="font-bold mb-2 text-base md:text-lg">
                      {formatHour(slot.startTime)} – {formatHour(slot.endTime)}
                    </div>
                    
                    <div className={`text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 ${isSelected ? 'text-white/90' : isFull ? 'text-rose-500' : 'text-primary'}`}>
                      {isFull ? (
                        <><i className="bi bi-x-circle"></i> Fully Booked</>
                      ) : (
                        <><i className="bi bi-check2-circle"></i> {slot.available} {slot.available === 1 ? 'Slot' : 'Slots'} Left</>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div ref={footerRef} className="mt-6 flex justify-between items-center border-t border-gray-100 pt-6">
        <button
          onClick={() => setCurrentStep(1)}
          className="text-text-light hover:text-dark font-medium transition-colors flex items-center gap-2"
        >
          <i className="bi bi-arrow-left"></i> Back
        </button>
        <button
          onClick={() => {
            if (patientData.fullName && selectedPackage) {
              setCurrentStep(5); // Skip to Review if already filled
            } else {
              setCurrentStep(3);
            }
          }}
          disabled={!selectedTimeSlot}
          className="px-8 py-3 bg-dark text-white rounded-full font-medium hover:bg-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg hover:shadow-xl"
        >
          Next Step <i className="bi bi-arrow-right"></i>
        </button>
      </div>
    </motion.div>
  );
}
