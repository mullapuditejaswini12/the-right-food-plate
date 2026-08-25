/* eslint-disable react/no-unescaped-entities */
"use client";

import AnimatedNumber from "@/components/Admin/UI/AnimatedNumber";
import { Appointment, Payment } from "@/lib/db";
import { motion } from "framer-motion";
import { fadeIn } from "@/components/Admin/UI/motion";

interface ProductivityMetricsProps {
  todaysAppointments: Appointment[];
  allAppointments: Appointment[];
  payments?: Payment[];
  onFilterClick: (filter: { date?: string, status?: string, payment?: string }) => void;
}

export default function ProductivityMetrics({ todaysAppointments, allAppointments, payments = [], onFilterClick }: ProductivityMetricsProps) {
  const todaysCompleted = todaysAppointments.filter(a => a.status === 'Completed').length;
  const todaysRemaining = todaysAppointments.filter(a => !['Completed', 'Cancelled', 'No Show'].includes(a.status)).length;
  const getLocalDateStr = (date: Date) => {
    const tzOffset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - tzOffset).toISOString().split('T')[0];
  };
  const todayStr = getLocalDateStr(new Date());

  const todaysRevenue = payments
    .filter(p => p.payment_status === 'Paid' && (p.created_at || p.paid_at || '').startsWith(todayStr))
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    
  const pendingPayments = allAppointments.filter(a => a.paymentStatus === 'Pending').length;
  const pendingFollowups = allAppointments.filter(a => a.status === 'Follow-up Scheduled').length;
  
  const totalRevenue = payments
    .filter(p => p.payment_status === 'Paid')
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  return (
    <motion.div variants={fadeIn} initial="initial" animate="animate" className="grid grid-cols-2 gap-4">
      
      {/* Remaining Appointments */}
      <div 
        onClick={() => onFilterClick({ date: 'Today' })}
        className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] cursor-pointer hover:border-primary/30 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgb(0,0,0,0.06)] transition-all duration-200"
      >
        <h4 className="text-xs text-text-muted font-bold tracking-wide uppercase mb-1">Remaining Today</h4>
        <p className="text-3xl font-bold text-dark font-[var(--font-heading)]"><AnimatedNumber value={todaysRemaining} /></p>
      </div>

      {/* Today's Completed */}
      <div 
        onClick={() => onFilterClick({ date: 'Today', status: 'Completed' })}
        className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] cursor-pointer hover:border-blue-300 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgb(0,0,0,0.06)] transition-all duration-200"
      >
        <h4 className="text-xs text-text-muted font-bold tracking-wide uppercase mb-1">Completed</h4>
        <p className="text-3xl font-bold text-blue-600 font-[var(--font-heading)]"><AnimatedNumber value={todaysCompleted} /></p>
      </div>

      {/* Pending Follow-ups */}
      <div 
        onClick={() => onFilterClick({ status: 'Follow-up Scheduled' })}
        className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] cursor-pointer hover:border-amber-300 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgb(0,0,0,0.06)] transition-all duration-200"
      >
        <h4 className="text-xs text-text-muted font-bold tracking-wide uppercase mb-1">Follow-ups Due</h4>
        <p className="text-3xl font-bold text-amber-600 font-[var(--font-heading)]"><AnimatedNumber value={pendingFollowups} /></p>
      </div>

      {/* Pending Payments */}
      <div 
        onClick={() => onFilterClick({ payment: 'Pending' })}
        className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] cursor-pointer hover:border-rose-300 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgb(0,0,0,0.06)] transition-all duration-200"
      >
        <h4 className="text-xs text-text-muted font-bold tracking-wide uppercase mb-1">Unpaid Inv.</h4>
        <p className="text-3xl font-bold text-rose-600 font-[var(--font-heading)]"><AnimatedNumber value={pendingPayments} /></p>
      </div>

      {/* Revenue Block (Full Width wrapper, 2 columns inside) */}
      <div className="col-span-2 grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-r from-emerald-50 to-[#E8F5EE] p-5 rounded-2xl border border-emerald-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <h4 className="text-xs text-emerald-800 font-bold tracking-wide uppercase">Today's Revenue</h4>
            <i className="bi bi-graph-up-arrow text-emerald-600"></i>
          </div>
          <p className="text-3xl font-bold text-emerald-700 font-[var(--font-heading)]"><AnimatedNumber value={todaysRevenue} prefix="₹" /></p>
        </div>

        <div className="bg-gradient-to-r from-indigo-50 to-indigo-100/50 p-5 rounded-2xl border border-indigo-100 shadow-[0_4px_15px_rgb(0,0,0,0.03)] flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <h4 className="text-xs text-indigo-800 font-bold tracking-wide uppercase">Total Revenue</h4>
            <i className="bi bi-bank text-indigo-600"></i>
          </div>
          <p className="text-3xl font-bold text-indigo-700 font-[var(--font-heading)]"><AnimatedNumber value={totalRevenue} prefix="₹" /></p>
        </div>
      </div>
      
    </motion.div>
  );
}
