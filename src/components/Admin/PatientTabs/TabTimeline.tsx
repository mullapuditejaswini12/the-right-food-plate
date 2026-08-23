/* eslint-disable react-hooks/purity */
"use client";

import { Patient, Appointment } from "@/lib/db";
import { motion } from "framer-motion";
import { fadeIn } from "@/components/Admin/UI/motion";
import EmptyState from "@/components/Admin/UI/EmptyState";
import { mapLeadSource } from "@/lib/leadSources";

export default function TabTimeline({ patient, appointments, onUpdate }: { patient: Patient, appointments: Appointment[], onUpdate?: () => void }) {
  type UnifiedEvent = { id: string, date: Date, type: string, title: string, desc: string, icon: string, color: string, googleMeetLink?: string | null };
  const events: UnifiedEvent[] = [];

  // 1. Base Event
  events.push({
    id: `creation-${patient.id}`,
    date: new Date(patient.createdAt),
    type: 'creation',
    title: `Patient Record Created`,
    desc: `Source: ${mapLeadSource(patient.leadSource)}`,
    icon: 'bi-person-check',
    color: 'bg-indigo-500'
  });

  // 2. Explicit Timeline Events
  if (patient.timeline) {
    patient.timeline.forEach((t, i) => {
      events.push({
        id: `pt-${patient.id}-${i}`,
        date: new Date(t.timestamp),
        type: 'system',
        title: t.action,
        desc: `By ${t.author}`,
        icon: 'bi-info-circle-fill',
        color: 'bg-blue-500'
      });
    });
  }

  // 3. Appointment Events
  appointments.forEach(a => {
    events.push({
      id: `ab-${a.id}`,
      date: new Date(a.createdAt),
      type: 'appointment_booked',
      title: 'Consultation Booked',
      desc: `${a.packageName || a.consultationType} for ${new Date(a.date).toLocaleDateString()}`,
      icon: 'bi-calendar-plus-fill',
      color: 'bg-amber-500'
    });
    
    const todayStr = new Date().toISOString().split('T')[0];
    
    if (a.status === 'Completed' && a.date <= todayStr) {
      events.push({
        id: `ac-${a.id}`,
        date: new Date(a.completedAt || `${a.date}T${a.endTime}`),
        type: 'appointment_completed',
        title: 'Consultation Completed',
        desc: `Package: ${a.packageName || a.consultationType}`,
        icon: 'bi-check-circle-fill',
        color: 'bg-emerald-500'
      });
    } else if (a.date > todayStr && a.status !== 'Cancelled') {
      events.push({
        id: `as-${a.id}`,
        date: new Date(`${a.date}T${a.startTime}`),
        type: 'appointment_scheduled',
        title: 'Upcoming Consultation',
        desc: `Package: ${a.packageName || a.consultationType}`,
        icon: 'bi-calendar-event-fill',
        color: 'bg-teal-500',
        googleMeetLink: a.meetingLink
      });
    }

    if (a.timeline) {
      a.timeline.forEach((t, i) => {
        let icon = 'bi-clock-fill';
        let color = 'bg-gray-400';
        
        const actionLower = t.action.toLowerCase();
        if (actionLower.includes('payment')) {
          icon = 'bi-currency-rupee';
          color = 'bg-emerald-500';
        } else if (actionLower.includes('measurement')) {
          icon = 'bi-rulers';
          color = 'bg-primary';
        } else if (actionLower.includes('diet plan')) {
          icon = 'bi-card-checklist';
          color = 'bg-teal-500';
        } else if (actionLower.includes('lab report')) {
          icon = 'bi-file-earmark-medical-fill';
          color = 'bg-rose-500';
        } else if (actionLower.includes('note')) {
          icon = 'bi-journal-text';
          color = 'bg-blue-500';
        }

        events.push({
          id: `at-${a.id}-${i}`,
          date: new Date(t.timestamp),
          type: 'appt_system',
          title: t.action,
          desc: `Appt ID: ${a.id.substring(0,8)}`,
          icon,
          color
        });
      });
    }
  });

  const sortedEvents = events.sort((a,b) => b.date.getTime() - a.date.getTime());

  // Group events by day
  const groupedEvents: { [key: string]: UnifiedEvent[] } = {};
  
  const today = new Date();
  today.setHours(0,0,0,0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  sortedEvents.forEach(ev => {
    const evDate = new Date(ev.date);
    evDate.setHours(0,0,0,0);
    
    let groupKey = '';
    if (evDate.getTime() === today.getTime()) {
      groupKey = 'Today';
    } else if (evDate.getTime() === yesterday.getTime()) {
      groupKey = 'Yesterday';
    } else if (evDate.getTime() > today.getTime()) {
      groupKey = 'Upcoming';
    } else {
      groupKey = evDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    }
    
    if (!groupedEvents[groupKey]) groupedEvents[groupKey] = [];
    groupedEvents[groupKey].push(ev);
  });

  const getRelativeTimeStr = (d: Date) => {
    const diff = Date.now() - d.getTime();
    if (diff < 0) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); // Future
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <motion.div variants={fadeIn} initial="initial" animate="animate" className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] flex items-center gap-2">
          <i className="bi bi-clock-history text-primary"></i> Patient Timeline
        </h3>
      </div>

      {sortedEvents.length === 0 ? (
        <EmptyState icon="bi-clock-history" title="No history yet" description="Activity will appear here over time." />
      ) : (
        <div className="space-y-8">
          {Object.keys(groupedEvents).map(group => (
            <div key={group} className="relative">
              <div className="sticky top-20 z-10 bg-white/90 backdrop-blur-sm py-2 mb-4 border-b border-gray-100 flex items-center gap-3">
                <div className="text-xs font-bold uppercase tracking-widest text-text-muted">{group}</div>
                <div className="flex-1 h-px bg-gray-100"></div>
              </div>

              <div className="relative border-l-2 border-gray-100 ml-4 space-y-6 pb-2">
                {groupedEvents[group].map((ev) => (
                  <div key={ev.id} className="relative pl-8 group">
                    <div className={`absolute -left-[11px] top-1 w-5 h-5 rounded-full ${ev.color} border-4 border-white shadow-sm flex items-center justify-center transition-transform group-hover:scale-110`}>
                    </div>
                    <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5">
                      <div className="flex justify-between items-start mb-1.5">
                        <div className="flex items-center gap-2">
                          <i className={`bi ${ev.icon} ${ev.color.replace('bg-', 'text-')}`}></i>
                          <h4 className="font-bold text-dark text-sm">{ev.title}</h4>
                        </div>
                        <div className="text-xs text-text-muted font-medium bg-gray-50 px-2 py-0.5 rounded-md border border-gray-100" title={ev.date.toLocaleString()}>
                          {getRelativeTimeStr(ev.date)}
                        </div>
                      </div>
                      <p className="text-sm text-text-light">{ev.desc}</p>
                      
                      {ev.googleMeetLink && (
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <a 
                            href={ev.googleMeetLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold hover:bg-blue-100 transition-colors"
                          >
                            <i className="bi bi-camera-video-fill"></i> Join Google Meet
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          
          <div className="relative border-l-2 border-gray-100 ml-4 pl-8 pt-2 opacity-50">
            <div className="absolute -left-[9px] top-3 w-4 h-4 rounded-full bg-gray-300 border-4 border-white"></div>
            <div className="text-sm font-bold text-gray-400">Beginning of Time</div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
