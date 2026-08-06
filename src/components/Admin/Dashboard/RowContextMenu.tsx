"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { AppointmentStatus } from "@/lib/db";

interface RowContextMenuProps {
  appointmentId: string;
  patientId: string;
  status: AppointmentStatus;
  onStatusChange: (id: string, newStatus: AppointmentStatus) => void;
  onDelete: (id: string) => void;
}

export default function RowContextMenu({ appointmentId, patientId, status, onStatusChange, onDelete }: RowContextMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [isOpen]);

  const handleCopyId = () => {
    navigator.clipboard.writeText(appointmentId);
    setIsOpen(false);
  };

  const handleStatus = (newStatus: AppointmentStatus) => {
    onStatusChange(appointmentId, newStatus);
    setIsOpen(false);
  };

  const isCompletedOrCancelled = status === 'Completed' || status === 'Cancelled' || status === 'No Show';

  return (
    <div className="relative inline-block text-left" ref={containerRef}>
      <button 
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        className="w-8 h-8 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-dark flex items-center justify-center transition-colors active:scale-[0.93]"
        aria-label="More actions"
      >
        <i className="bi bi-three-dots-vertical"></i>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, transformOrigin: "top right" }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.1 }}
            className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50 overflow-hidden"
          >
            <div className="px-3 py-1.5 border-b border-gray-100 mb-1">
              <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Actions</div>
            </div>

            <Link 
              href={`/admin/appointments/${appointmentId}`}
              className="flex items-center gap-2 px-4 py-2 text-sm text-dark hover:bg-gray-50 transition-colors w-full text-left"
            >
              <i className="bi bi-calendar-check text-primary"></i> Open Appointment
            </Link>
            
            <Link 
              href={`/admin/patients/${patientId}`}
              className="flex items-center gap-2 px-4 py-2 text-sm text-dark hover:bg-gray-50 transition-colors w-full text-left"
            >
              <i className="bi bi-person-circle text-blue-500"></i> Open CRM
            </Link>

            <button 
              onClick={handleCopyId}
              className="flex items-center gap-2 px-4 py-2 text-sm text-dark hover:bg-gray-50 transition-colors w-full text-left"
            >
              <i className="bi bi-clipboard text-gray-500"></i> Copy Appt ID
            </button>

            {!isCompletedOrCancelled && (
              <>
                <div className="my-1 border-t border-gray-100"></div>
                <button 
                  onClick={() => handleStatus('Completed')}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-emerald-600 hover:bg-emerald-50 transition-colors w-full text-left font-medium"
                >
                  <i className="bi bi-check2-all"></i> Mark Completed
                </button>
                <button 
                  onClick={() => handleStatus('Rescheduled')}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-amber-600 hover:bg-amber-50 transition-colors w-full text-left font-medium"
                >
                  <i className="bi bi-calendar-event"></i> Reschedule
                </button>
                <button 
                  onClick={() => handleStatus('No Show')}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 transition-colors w-full text-left font-medium"
                >
                  <i className="bi bi-person-x"></i> Mark No Show
                </button>
                <button 
                  onClick={() => handleStatus('Cancelled')}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition-colors w-full text-left font-medium"
                >
                  <i className="bi bi-x-circle"></i> Cancel Appt
                </button>
              </>
            )}

            <div className="my-1 border-t border-gray-100"></div>
            
            <button 
              onClick={() => { setIsOpen(false); onDelete(appointmentId); }}
              className="flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition-colors w-full text-left"
            >
              <i className="bi bi-trash3"></i> Delete
            </button>
            
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
