"use client";

import { Patient, Appointment } from "@/lib/db";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import StatusBadge from "@/components/Admin/UI/StatusBadge";
import { config } from "@/lib/config";

interface QuickPatientPreviewProps {
  patient: Patient;
  latestAppointment?: Appointment;
  children: React.ReactNode;
}

export default function QuickPatientPreview({ patient, latestAppointment, children }: QuickPatientPreviewProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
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

  const handleWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (patient.phone) {
      window.open(`https://wa.me/${patient.phone.replace(/\D/g, '')}`, '_blank');
    }
  };

  const handleCall = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (patient.phone) {
      window.location.href = `tel:${patient.phone}`;
    }
  };

  return (
    <div className="relative inline-block" ref={containerRef}>
      <div 
        className="cursor-pointer"
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
      >
        {children}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 left-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 p-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-3 border-b border-gray-100 pb-3">
              <div>
                <h4 className="font-bold text-dark text-base">{patient.fullName}</h4>
                <div className="text-xs text-text-muted flex items-center gap-2 mt-0.5">
                  <span>{patient.age ? `${patient.age}y` : 'Age N/A'}</span>
                  <span>•</span>
                  <span>{patient.gender || 'N/A'}</span>
                </div>
              </div>
              <StatusBadge status={patient.status || 'Lead'} size="sm" />
            </div>

            <div className="space-y-2 mb-4">
              <div className="text-xs">
                <span className="text-text-muted">Goal:</span> <span className="font-medium text-dark">{patient.medicalCondition || 'General'}</span>
              </div>
              {latestAppointment && (
                <>
                  <div className="text-xs">
                    <span className="text-text-muted">Package:</span> <span className="font-medium text-dark">{latestAppointment.packageName || latestAppointment.consultationType}</span>
                  </div>
                  <div className="text-xs">
                    <span className="text-text-muted">Appt:</span> <span className="font-medium text-dark">{new Date(latestAppointment.date).toLocaleDateString()} {latestAppointment.startTime}</span>
                  </div>
                  <div className="text-xs flex items-center gap-1">
                    <span className="text-text-muted">Payment:</span> 
                    <span className={`font-medium ${latestAppointment.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {latestAppointment.paymentStatus}
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="flex gap-2">
              <button onClick={handleWhatsApp} className="flex-1 py-1.5 bg-[#E8F5EE] text-emerald-700 rounded-lg text-xs font-bold hover:bg-emerald-100 transition-colors flex items-center justify-center gap-1.5">
                <i className="bi bi-whatsapp"></i> Chat
              </button>
              <button onClick={handleCall} className="flex-1 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold hover:bg-blue-100 transition-colors flex items-center justify-center gap-1.5">
                <i className="bi bi-telephone"></i> Call
              </button>
              <Link href={`/admin/patients/${patient.id}`} className="flex-1 py-1.5 bg-gray-100 text-dark rounded-lg text-xs font-bold hover:bg-gray-200 transition-colors flex items-center justify-center gap-1.5">
                <i className="bi bi-person"></i> Open
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
