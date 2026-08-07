/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Appointment, Patient } from "@/lib/db";
import { motion } from "framer-motion";
import { fadeIn } from "@/components/Admin/UI/motion";
import Link from "next/link";

interface UpcomingFollowUpsProps {
  appointments: Appointment[];
}

export default function UpcomingFollowUps({ appointments }: UpcomingFollowUpsProps) {
  
  const followUps = appointments.filter(a => a.status === 'Follow-up Scheduled');

  const today = new Date();
  today.setHours(0,0,0,0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const endOfWeek = new Date(today);
  endOfWeek.setDate(endOfWeek.getDate() + (7 - endOfWeek.getDay()));

  const getDayLabel = (dateStr: string) => {
    const d = new Date(dateStr);
    d.setHours(0,0,0,0);
    if (d.getTime() === today.getTime()) return 'Today';
    if (d.getTime() === tomorrow.getTime()) return 'Tomorrow';
    if (d.getTime() <= endOfWeek.getTime()) return 'This Week';
    return 'Later';
  };

  const sorted = followUps.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(0, 5);

  return (
    <motion.div variants={fadeIn} initial="initial" animate="animate" className="bg-white rounded-[24px] border border-amber-100 p-6 shadow-[0_4px_15px_rgb(0,0,0,0.02)] h-full bg-gradient-to-b from-white to-amber-50/30">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold tracking-wide uppercase text-amber-800">Follow-ups Due</h3>
        <span className="bg-amber-100 text-amber-800 font-bold text-xs px-2 py-0.5 rounded-full">{followUps.length}</span>
      </div>

      <div className="space-y-3">
        {sorted.map(app => (
          <Link href={`/admin/appointments/${app.id}`} key={app.id} className="block bg-white p-3 rounded-xl border border-amber-100 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
            <div className="flex justify-between items-start mb-1">
              <div className="font-bold text-dark text-sm truncate pr-2">{(app as any).patient?.fullName || 'Unknown'}</div>
              <div className={`text-xs font-bold px-2 py-0.5 rounded-md ${getDayLabel(app.date) === 'Today' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'}`}>
                {getDayLabel(app.date)}
              </div>
            </div>
            <div className="text-xs text-text-muted flex items-center gap-1.5">
              <i className="bi bi-telephone"></i> {(app as any).patient?.phone || 'N/A'}
            </div>
          </Link>
        ))}
        {sorted.length === 0 && (
          <div className="text-sm text-amber-700/60 text-center py-4">No pending follow-ups.</div>
        )}
      </div>
    </motion.div>
  );
}
