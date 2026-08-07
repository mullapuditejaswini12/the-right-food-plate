/* eslint-disable react-hooks/purity */
"use client";

import { Appointment, Patient } from "@/lib/db";
import { motion } from "framer-motion";
import { fadeIn } from "@/components/Admin/UI/motion";
import Link from "next/link";

interface RecentActivityFeedProps {
  patients: Patient[];
  appointments: Appointment[];
}

export default function RecentActivityFeed({ patients, appointments }: RecentActivityFeedProps) {
  
  type Activity = { id: string, date: Date, type: string, title: string, subtitle: string, icon: string, color: string, href: string };
  const activities: Activity[] = [];

  // Patient Creations
  patients.forEach(p => {
    activities.push({
      id: `p-${p.id}`,
      date: new Date(p.createdAt),
      type: 'creation',
      title: 'Patient Registered',
      subtitle: p.fullName,
      icon: 'bi-person-plus',
      color: 'bg-indigo-100 text-indigo-600',
      href: `/admin/patients/${p.id}`
    });
    
    if (p.timeline) {
      p.timeline.forEach((t, i) => {
        activities.push({
          id: `pt-${p.id}-${i}`,
          date: new Date(t.timestamp),
          type: 'patient_system',
          title: t.action,
          subtitle: p.fullName,
          icon: 'bi-info-circle',
          color: 'bg-blue-100 text-blue-600',
          href: `/admin/patients/${p.id}`
        });
      });
    }
  });

  // Appointment Events
  appointments.forEach(a => {
    activities.push({
      id: `a-${a.id}`,
      date: new Date(a.createdAt),
      type: 'appointment_booked',
      title: 'Appointment Booked',
      subtitle: a.packageName || a.consultationType || 'Consultation',
      icon: 'bi-calendar-plus',
      color: 'bg-emerald-100 text-emerald-600',
      href: `/admin/appointments/${a.id}`
    });

    if (a.timeline) {
      a.timeline.forEach((t, i) => {
        let icon = 'bi-clock';
        let color = 'bg-gray-100 text-gray-600';
        
        if (t.action.toLowerCase().includes('payment')) {
          icon = 'bi-currency-rupee';
          color = 'bg-emerald-100 text-emerald-600';
        } else if (t.action.toLowerCase().includes('measurement')) {
          icon = 'bi-rulers';
          color = 'bg-primary/20 text-primary';
        } else if (t.action.toLowerCase().includes('diet plan')) {
          icon = 'bi-card-checklist';
          color = 'bg-teal-100 text-teal-600';
        } else if (t.action.toLowerCase().includes('lab report')) {
          icon = 'bi-file-earmark-medical';
          color = 'bg-rose-100 text-rose-600';
        }

        activities.push({
          id: `at-${a.id}-${i}`,
          date: new Date(t.timestamp),
          type: 'appt_system',
          title: t.action,
          subtitle: `Appt: ${a.id.substring(0,8)}`,
          icon,
          color,
          href: `/admin/appointments/${a.id}`
        });
      });
    }
  });

  // Sort and take top 8
  const sorted = activities.sort((a,b) => b.date.getTime() - a.date.getTime()).slice(0, 8);

  const getRelativeTime = (d: Date) => {
    const diff = Date.now() - d.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return `Yesterday`;
    return `${days}d ago`;
  };

  return (
    <motion.div variants={fadeIn} initial="initial" animate="animate" className="bg-white rounded-[24px] border border-gray-100 p-6 shadow-[0_4px_15px_rgb(0,0,0,0.02)] h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold tracking-wide uppercase text-text-muted">Recent Activity</h3>
      </div>

      <div className="space-y-4">
        {sorted.map(act => (
          <Link href={act.href} key={act.id} className="flex items-start gap-3 group p-2 -mx-2 rounded-xl hover:bg-gray-50 transition-colors">
            <div className={`w-8 h-8 rounded-full ${act.color} flex items-center justify-center shrink-0 mt-0.5 shadow-sm`}>
              <i className={`bi ${act.icon} text-sm`}></i>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold text-dark group-hover:text-primary transition-colors truncate">{act.title}</div>
              <div className="text-xs text-text-light truncate">{act.subtitle}</div>
            </div>
            <div className="text-xs font-medium text-text-muted shrink-0 pt-0.5">
              {getRelativeTime(act.date)}
            </div>
          </Link>
        ))}
        {sorted.length === 0 && (
          <div className="text-sm text-text-muted text-center py-4">No recent activity.</div>
        )}
      </div>
    </motion.div>
  );
}
