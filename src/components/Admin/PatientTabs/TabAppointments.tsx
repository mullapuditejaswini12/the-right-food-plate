"use client";

import { Appointment } from "@/lib/db";
import Link from "next/link";

export default function TabAppointments({ appointments }: { appointments: Appointment[], onUpdate?: () => void }) {
  const sortedAppts = [...appointments].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] flex items-center gap-2">
          <i className="bi bi-calendar-check text-primary"></i> Appointments
        </h3>
        <button className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-all shadow-sm flex items-center gap-2 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none">
          <i className="bi bi-plus-lg"></i> Book Appointment
        </button>
      </div>

      {sortedAppts.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 border border-dashed border-gray-200 rounded-2xl">
          <i className="bi bi-calendar-x text-4xl text-gray-300 mb-2 block"></i>
          <p className="text-text-muted font-medium">No appointments found for this patient.</p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-gray-100 rounded-2xl">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-text-muted uppercase text-[10px] font-bold tracking-wider">
              <tr>
                <th className="px-4 py-3">Date & Time</th>
                <th className="px-4 py-3">Package / Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {sortedAppts.map(a => {
                const isUpcoming = new Date(`${a.date}T${a.startTime}`) > new Date();
                
                return (
                  <tr key={a.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-4">
                      <div className="font-bold text-dark">{new Date(a.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'})}</div>
                      <div className="text-xs text-text-muted mt-0.5">{a.startTime} - {a.endTime}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-semibold text-dark">{a.packageName || 'Consultation'}</div>
                      {a.optionalAddons && a.optionalAddons.length > 0 && (
                         <div className="text-[10px] text-text-light mt-0.5 truncate max-w-[150px]">+ {a.optionalAddons.join(', ')}</div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`px-2 py-1 rounded-md text-[10px] uppercase font-bold tracking-wider whitespace-nowrap
                        ${a.status === 'Completed' ? 'bg-gray-100 text-gray-500' : 
                          a.status === 'Cancelled' ? 'bg-rose-100 text-rose-600' : 
                          isUpcoming ? 'bg-primary/10 text-primary' : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Link 
                        href={`/admin/appointments/${a.id}`}
                        className="w-8 h-8 rounded-full inline-flex items-center justify-center bg-gray-50 text-gray-500 hover:bg-primary hover:text-white transition-colors"
                        title="View Details"
                      >
                        <i className="bi bi-arrow-right"></i>
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
