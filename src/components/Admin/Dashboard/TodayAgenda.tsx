/* eslint-disable react/no-unescaped-entities */
"use client";

import { Appointment, Patient } from "@/lib/db";
import { motion } from "framer-motion";
import StatusBadge from "@/components/Admin/UI/StatusBadge";
import Link from "next/link";
import EmptyState from "@/components/Admin/UI/EmptyState";
import { config } from "@/lib/config";
import { fadeIn } from "@/components/Admin/UI/motion";

type PopulatedAppointment = Appointment & { patient?: Patient };

interface TodayAgendaProps {
  appointments: PopulatedAppointment[];
  onComplete: (id: string) => void;
  onOpenPatient: (id: string) => void;
}

export default function TodayAgenda({ appointments, onComplete, onOpenPatient }: TodayAgendaProps) {
  // Sort by start time
  const sorted = [...appointments].sort((a, b) => {
    return a.startTime.localeCompare(b.startTime);
  });

  if (sorted.length === 0) {
    return (
      <div className="bg-white rounded-[24px] border border-gray-100 p-8 text-center h-full flex flex-col justify-center shadow-sm">
        <EmptyState
          icon="bi-calendar-check"
          title="No appointments today"
          description="Your agenda is clear for the day."
          action={{ label: "View Calendar", href: "/admin/calendar" }}
        />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[24px] border border-gray-100 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] h-full">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold font-[var(--font-heading)] text-dark">Today's Agenda</h3>
        <span className="bg-primary/10 text-primary font-bold text-xs px-3 py-1 rounded-full">
          {sorted.length} {sorted.length === 1 ? 'Appointment' : 'Appointments'}
        </span>
      </div>

      <div className="relative border-l-2 border-gray-100 ml-4 space-y-6 pb-2">
        {sorted.map((app, index) => {
          const isCompleted = app.status === 'Completed';
          const isCancelled = app.status === 'Cancelled' || app.status === 'No Show';
          
          let dotColor = 'bg-primary border-white';
          if (isCompleted) dotColor = 'bg-blue-500 border-white';
          if (isCancelled) dotColor = 'bg-gray-300 border-white';

          return (
            <motion.div 
              key={app.id}
              variants={fadeIn}
              initial="initial"
              animate="animate"
              transition={{ delay: index * 0.05 }}
              className="relative pl-6"
            >
              <div className={`absolute -left-[11px] top-1.5 w-5 h-5 rounded-full ${dotColor} border-4 shadow-sm z-10`}></div>
              
              <div className={`p-4 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                isCompleted ? 'bg-gray-50/50 border-gray-100 opacity-80' : 
                isCancelled ? 'bg-gray-50 border-gray-100 opacity-60' : 
                'bg-white border-primary/20 shadow-sm'
              }`}>
                <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                  <div>
                    <div className="text-sm font-bold text-dark font-mono bg-gray-100 inline-block px-2 py-0.5 rounded-md mb-2">
                      {app.startTime} - {app.endTime}
                    </div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-dark text-base cursor-pointer hover:text-primary transition-colors" onClick={() => onOpenPatient(app.patientId)}>
                        {app.patient?.fullName || "Unknown Patient"}
                      </h4>
                    </div>
                  </div>
                  <StatusBadge status={app.status} size="sm" />
                </div>

                <div className="text-xs text-text-muted mb-4 font-medium flex items-center gap-1.5">
                  <i className="bi bi-box"></i> {app.packageName || app.consultationType}
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-gray-100/60 mt-auto">
                  {app.patient?.phone && (
                    <>
                      <a href={`tel:${app.patient.phone}`} className="w-8 h-8 rounded-lg bg-gray-100 text-text-muted hover:bg-gray-200 hover:text-dark flex items-center justify-center transition-colors" title="Call">
                        <i className="bi bi-telephone-fill text-xs"></i>
                      </a>
                      <a href={`https://wa.me/${app.patient.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-lg bg-[#E8F5EE] text-emerald-600 hover:bg-emerald-100 flex items-center justify-center transition-colors" title="WhatsApp">
                        <i className="bi bi-whatsapp text-xs"></i>
                      </a>
                    </>
                  )}
                  
                  {app.meetingLink && (
                    <a 
                      href={app.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-[#E8F0FE] text-blue-700 text-xs font-bold rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-1.5 border border-blue-200"
                      title="Join Google Meet"
                    >
                      <i className="bi bi-camera-video-fill"></i> Meet
                    </a>
                  )}
                  
                  <Link href={`/admin/appointments/${app.id}`} className="px-3 py-1.5 bg-gray-100 text-dark text-xs font-bold rounded-lg hover:bg-gray-200 transition-colors ml-auto">
                    Open
                  </Link>
                  
                  {!isCompleted && !isCancelled && (
                    <button 
                      onClick={() => onComplete(app.id)}
                      className="px-3 py-1.5 bg-blue-50 text-blue-600 text-xs font-bold rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      Complete
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
