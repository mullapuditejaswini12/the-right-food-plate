"use client";

import { Patient, Appointment } from "@/lib/db";

export default function TabTimeline({ patient, appointments }: { patient: Patient, appointments: Appointment[], onUpdate?: () => void }) {
  // Combine all timeline events:
  // 1. Patient.timeline events
  // 2. Appointment.timeline events
  // 3. Implied events (Lead created, Appointment booked)
  
  type UnifiedEvent = { date: Date, type: string, title: string, desc: string, icon: string, color: string };
  const events: UnifiedEvent[] = [];

  // 1. Base Event
  events.push({
    date: new Date(patient.createdAt),
    type: 'creation',
    title: `Patient Record Created`,
    desc: `Source: ${patient.leadSource || 'Unknown'}`,
    icon: 'bi-person-plus-fill',
    color: 'bg-emerald-500'
  });

  // 2. Explicit Timeline Events
  if (patient.timeline) {
    patient.timeline.forEach(t => {
      events.push({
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
    // 3a. The booking event itself
    events.push({
      date: new Date(a.createdAt),
      type: 'appointment_booked',
      title: 'Consultation Booked',
      desc: `Scheduled for ${new Date(a.date).toLocaleDateString()} at ${a.startTime}`,
      icon: 'bi-calendar-plus-fill',
      color: 'bg-amber-500'
    });
    
    // 3b. The consultation status (completed or scheduled)
    const today = new Date().toISOString().split('T')[0];
    
    if (a.status === 'Completed' && a.date <= today) {
      // Actually completed in the past/today
      events.push({
        date: new Date(a.completedAt || `${a.date}T${a.endTime}`),
        type: 'appointment_completed',
        title: 'Consultation Completed',
        desc: `Package: ${a.packageName}`,
        icon: 'bi-check-circle-fill',
        color: 'bg-indigo-500'
      });
    } else if (a.date > today && a.status !== 'Cancelled') {
      // Future appointment
      events.push({
        date: new Date(`${a.date}T${a.startTime}`),
        type: 'appointment_scheduled',
        title: 'Upcoming Consultation',
        desc: `Package: ${a.packageName}`,
        icon: 'bi-calendar-event-fill',
        color: 'bg-teal-500'
      });
    }

    // 3c. Appointment-specific timeline events
    if (a.timeline) {
      a.timeline.forEach(t => {
        
        let icon = 'bi-clock-fill';
        let color = 'bg-gray-400';
        
        // Add distinct icons/colors based on action text
        if (t.action.toLowerCase().includes('payment')) {
          icon = 'bi-currency-rupee';
          color = 'bg-emerald-600';
        } else if (t.action.toLowerCase().includes('measurement')) {
          icon = 'bi-rulers';
          color = 'bg-primary';
        } else if (t.action.toLowerCase().includes('diet plan')) {
          icon = 'bi-card-checklist';
          color = 'bg-emerald-500';
        } else if (t.action.toLowerCase().includes('lab report')) {
          icon = 'bi-file-earmark-medical-fill';
          color = 'bg-rose-500';
        } else if (t.action.toLowerCase().includes('note')) {
          icon = 'bi-journal-text';
          color = 'bg-blue-500';
        }

        events.push({
          date: new Date(t.timestamp),
          type: 'appt_system',
          title: t.action,
          desc: `Appt: ${a.id.substring(0,8)}`,
          icon,
          color
        });
      });
    }
  });

  const sortedEvents = events.sort((a,b) => b.date.getTime() - a.date.getTime());

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] flex items-center gap-2">
          <i className="bi bi-clock-history text-primary"></i> Patient Timeline
        </h3>
      </div>

      <div className="relative border-l-2 border-gray-100 ml-4 space-y-8 pb-8">
        {sortedEvents.map((ev, i) => (
          <div key={i} className="relative pl-8">
            <div className={`absolute -left-[11px] top-1 w-5 h-5 rounded-full ${ev.color} border-4 border-white shadow-sm flex items-center justify-center`}>
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <i className={`bi ${ev.icon} ${ev.color.replace('bg-', 'text-')}`}></i>
                  <h4 className="font-bold text-dark text-sm">{ev.title}</h4>
                </div>
                <div className="text-xs text-text-muted font-medium bg-gray-50 px-2 py-1 rounded-md">
                  {ev.date.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
                </div>
              </div>
              <p className="text-sm text-text-light">{ev.desc}</p>
            </div>
          </div>
        ))}

        <div className="relative pl-8 opacity-50">
          <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-gray-300 border-4 border-white"></div>
          <div className="text-sm font-bold text-gray-400">Beginning of Time</div>
        </div>
      </div>
    </div>
  );
}
