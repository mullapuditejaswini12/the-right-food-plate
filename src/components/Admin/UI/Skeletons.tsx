"use client";

import React from "react";

// ─── Skeleton Primitives ────────────────────────────────

function Pulse({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-gray-200/70 rounded-xl ${className}`} />
  );
}

export function SkeletonLine({ width = "w-full", height = "h-4" }: { width?: string; height?: string }) {
  return <Pulse className={`${width} ${height}`} />;
}

export function SkeletonCircle({ size = "w-10 h-10" }: { size?: string }) {
  return <Pulse className={`${size} !rounded-full`} />;
}

// ─── Composite Skeletons ────────────────────────────────

export function DashboardSkeleton() {
  return (
    <div className="space-y-8 motion-reduce:animate-none">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div className="space-y-2">
          <Pulse className="h-8 w-56" />
          <Pulse className="h-4 w-80" />
        </div>
        <Pulse className="h-10 w-10 !rounded-2xl" />
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 space-y-3">
            <Pulse className="h-3 w-24" />
            <Pulse className="h-7 w-16" />
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-[32px] border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex gap-3">
          <Pulse className="h-10 w-48 !rounded-xl" />
          <Pulse className="h-10 w-32 !rounded-xl" />
          <Pulse className="h-10 w-28 !rounded-xl" />
          <Pulse className="h-10 w-28 !rounded-xl" />
        </div>
        <div className="p-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-6 py-5 border-b border-gray-50 last:border-0">
              <Pulse className="h-5 w-5 !rounded" />
              <div className="flex-1 space-y-2">
                <Pulse className="h-4 w-32" />
                <Pulse className="h-3 w-48" />
              </div>
              <Pulse className="h-4 w-24" />
              <Pulse className="h-4 w-20" />
              <Pulse className="h-6 w-20 !rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CalendarSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Pulse className="h-7 w-48" />
          <Pulse className="h-4 w-64" />
        </div>
        <Pulse className="h-10 w-48 !rounded-2xl" />
      </div>
      <div className="grid grid-cols-7 gap-3">
        {Array.from({ length: 7 }).map((_, i) => (
          <Pulse key={`h-${i}`} className="h-5 w-full" />
        ))}
        {Array.from({ length: 35 }).map((_, i) => (
          <Pulse key={i} className="aspect-square !rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function AppointmentDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Pulse className="h-4 w-32" />
        <Pulse className="h-8 w-64" />
        <Pulse className="h-4 w-48" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white p-8 rounded-[32px] border border-gray-100 space-y-6">
              <Pulse className="h-6 w-48" />
              <div className="grid grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, j) => (
                  <div key={j} className="space-y-2">
                    <Pulse className="h-3 w-20" />
                    <Pulse className="h-5 w-32" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-[32px] border border-gray-100 space-y-4">
            <Pulse className="h-6 w-36" />
            <Pulse className="h-32 w-full !rounded-2xl" />
            <Pulse className="h-10 w-full !rounded-xl" />
          </div>
          <div className="bg-white p-6 rounded-[32px] border border-gray-100 space-y-4">
            <Pulse className="h-6 w-36" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-3 items-start">
                <Pulse className="w-5 h-5 !rounded-full shrink-0 mt-1" />
                <div className="space-y-2 flex-1">
                  <Pulse className="h-4 w-full" />
                  <Pulse className="h-3 w-32" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PatientProfileSkeleton() {
  return (
    <div className="space-y-6">
      {/* Back + Header */}
      <Pulse className="h-4 w-28" />
      <div className="bg-white p-8 rounded-[32px] border border-gray-100">
        <div className="flex items-center gap-6">
          <Pulse className="w-20 h-20 !rounded-full shrink-0" />
          <div className="flex-1 space-y-3">
            <Pulse className="h-7 w-48" />
            <div className="flex gap-6">
              <Pulse className="h-4 w-32" />
              <Pulse className="h-4 w-36" />
            </div>
          </div>
          <Pulse className="h-6 w-24 !rounded-full" />
        </div>
      </div>
      {/* Tabs */}
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <Pulse key={i} className="h-10 w-28 !rounded-xl shrink-0" />
        ))}
      </div>
      {/* Content */}
      <div className="bg-white p-8 rounded-[32px] border border-gray-100 space-y-6">
        <Pulse className="h-6 w-40" />
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Pulse className="h-3 w-20" />
              <Pulse className="h-5 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="bg-white rounded-[32px] border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex gap-3">
        <Pulse className="h-10 w-48 !rounded-xl" />
        <Pulse className="h-10 w-32 !rounded-xl" />
      </div>
      <div className="p-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-6 px-6 py-5 border-b border-gray-50 last:border-0">
            {Array.from({ length: cols }).map((_, j) => (
              <Pulse key={j} className="h-4 flex-1" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="bg-white p-8 rounded-[32px] border border-gray-100 space-y-6 max-w-4xl">
      <Pulse className="h-7 w-56" />
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Pulse className="h-3 w-24" />
            <Pulse className="h-12 w-full !rounded-xl" />
          </div>
        ))}
      </div>
      <div className="flex justify-end">
        <Pulse className="h-12 w-40 !rounded-xl" />
      </div>
    </div>
  );
}
