"use client";

import React from "react";

type AppointmentStatusType = 
  | "Booked" | "Confirmed" | "Consultation Started" | "Consultation Completed"
  | "Diet Plan Uploaded" | "Diet Plan Delivered" | "Follow-up Scheduled"
  | "Completed" | "Cancelled" | "Rescheduled" | "No Show";

type PaymentStatusType = "Paid" | "Pending" | "Failed" | "Refunded";

type StatusType = AppointmentStatusType | PaymentStatusType;

const STATUS_CONFIG: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  'Booked':                 { bg: 'bg-sky-50',     text: 'text-sky-700',     border: 'border-sky-200',     dot: 'bg-sky-500' },
  'Confirmed':              { bg: 'bg-primary/10', text: 'text-primary',     border: 'border-primary/20',  dot: 'bg-primary' },
  'Consultation Started':   { bg: 'bg-blue-50',    text: 'text-blue-700',    border: 'border-blue-200',    dot: 'bg-blue-500' },
  'Consultation Completed': { bg: 'bg-indigo-50',  text: 'text-indigo-700',  border: 'border-indigo-200',  dot: 'bg-indigo-500' },
  'Diet Plan Uploaded':     { bg: 'bg-purple-50',  text: 'text-purple-700',  border: 'border-purple-200',  dot: 'bg-purple-500' },
  'Diet Plan Delivered':    { bg: 'bg-fuchsia-50', text: 'text-fuchsia-700', border: 'border-fuchsia-200', dot: 'bg-fuchsia-500' },
  'Follow-up Scheduled':    { bg: 'bg-teal-50',    text: 'text-teal-700',    border: 'border-teal-200',    dot: 'bg-teal-500' },
  'Completed':              { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' },
  'Cancelled':              { bg: 'bg-rose-50',    text: 'text-rose-700',    border: 'border-rose-200',    dot: 'bg-rose-500' },
  'Rescheduled':            { bg: 'bg-orange-50',  text: 'text-orange-700',  border: 'border-orange-200',  dot: 'bg-orange-500' },
  'No Show':                { bg: 'bg-gray-100',   text: 'text-gray-600',    border: 'border-gray-200',    dot: 'bg-gray-400' },
  // Payment statuses
  'Paid':                   { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' },
  'Pending':                { bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',   dot: 'bg-amber-500' },
  'Failed':                 { bg: 'bg-rose-50',    text: 'text-rose-700',    border: 'border-rose-200',    dot: 'bg-rose-500' },
  'Refunded':               { bg: 'bg-gray-100',   text: 'text-gray-600',    border: 'border-gray-200',    dot: 'bg-gray-400' },
};

const FALLBACK = { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', dot: 'bg-gray-400' };

interface StatusBadgeProps {
  status: StatusType | string;
  showDot?: boolean;
  size?: "sm" | "md";
  className?: string;
}

export default function StatusBadge({ status, showDot = true, size = "sm", className = "" }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] || FALLBACK;
  
  const sizeClasses = size === "md" 
    ? "px-3.5 py-1.5 text-xs" 
    : "px-2.5 py-0.5 text-[11px]";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-bold border whitespace-nowrap ${config.bg} ${config.text} ${config.border} ${sizeClasses} ${className}`}>
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${config.dot} shrink-0`}></span>}
      {status}
    </span>
  );
}
