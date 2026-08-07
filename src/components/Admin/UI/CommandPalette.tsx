/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { scaleIn, backdrop } from "./motion";

interface CommandItem {
  id: string;
  label: string;
  icon: string;
  group: string;
  href?: string;
  action?: () => void;
  keywords?: string[];
}

const NAV_ITEMS: CommandItem[] = [
  { id: "nav-dashboard",     label: "Dashboard",          icon: "bi-grid-1x2",           group: "Navigation", href: "/admin" },
  { id: "nav-calendar",      label: "Monthly Calendar",   icon: "bi-calendar3",           group: "Navigation", href: "/admin/calendar" },
  { id: "nav-patients",      label: "Patients CRM",       icon: "bi-people",              group: "Navigation", href: "/admin/patients", keywords: ["crm", "patient", "list"] },
  { id: "nav-settings",      label: "Practice Settings",  icon: "bi-sliders",             group: "Navigation", href: "/admin/settings", keywords: ["config", "configuration"] },
  { id: "nav-availability",  label: "Availability Manager", icon: "bi-calendar-x",        group: "Navigation", href: "/admin/availability", keywords: ["schedule", "vacation", "holiday", "block"] },
];

const ACTION_ITEMS: CommandItem[] = [
  { id: "act-refresh",       label: "Refresh Data",       icon: "bi-arrow-clockwise",     group: "Actions", keywords: ["reload", "sync"] },
  { id: "act-export",        label: "Export CSV",          icon: "bi-download",            group: "Actions", keywords: ["download", "csv"] },
  { id: "act-website",       label: "Open Website",       icon: "bi-box-arrow-up-right",  group: "Actions", keywords: ["site", "public"] },
];

const ALL_ITEMS = [...NAV_ITEMS, ...ACTION_ITEMS];

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Global keyboard listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
      if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Filter items
  const filtered = query.trim()
    ? ALL_ITEMS.filter(item => {
        const q = query.toLowerCase();
        return (
          item.label.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q) ||
          item.keywords?.some(k => k.includes(q))
        );
      })
    : ALL_ITEMS;

  // Group filtered items
  const groups = filtered.reduce<Record<string, CommandItem[]>>((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});

  const flatItems = Object.values(groups).flat();

  const executeItem = useCallback((item: CommandItem) => {
    setIsOpen(false);
    if (item.href) {
      router.push(item.href);
    } else if (item.action) {
      item.action();
    } else if (item.id === "act-website") {
      window.open("/", "_blank");
    }
  }, [router]);

  // Keyboard nav within palette
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex(prev => (prev + 1) % flatItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(prev => (prev - 1 + flatItems.length) % flatItems.length);
    } else if (e.key === "Enter" && flatItems[activeIndex]) {
      e.preventDefault();
      executeItem(flatItems[activeIndex]);
    }
  };

  // Scroll active item into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-index="${activeIndex}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9998] flex items-start justify-center pt-[15vh]">
          <motion.div
            variants={backdrop}
            initial="initial"
            animate="animate"
            exit="exit"
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />

          <motion.div
            variants={scaleIn}
            initial="initial"
            animate="animate"
            exit="exit"
            className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden"
            onKeyDown={handleKeyDown}
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 px-4 border-b border-gray-100">
              <i className="bi bi-search text-gray-400"></i>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActiveIndex(0); }}
                placeholder="Type a command or search..."
                className="flex-1 py-4 text-sm outline-none bg-transparent placeholder:text-gray-400"
                autoComplete="off"
              />
              <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-bold text-gray-400 bg-gray-100 rounded-md border border-gray-200">
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div ref={listRef} className="max-h-[300px] overflow-y-auto py-2">
              {flatItems.length === 0 ? (
                <div className="py-8 text-center text-sm text-gray-400">
                  <i className="bi bi-search text-2xl block mb-2"></i>
                  No results for &quot;{query}&quot;
                </div>
              ) : (
                Object.entries(groups).map(([group, items]) => (
                  <div key={group}>
                    <div className="px-4 pt-3 pb-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      {group}
                    </div>
                    {items.map((item) => {
                      const globalIdx = flatItems.indexOf(item);
                      return (
                        <button
                          key={item.id}
                          data-index={globalIdx}
                          onClick={() => executeItem(item)}
                          onMouseEnter={() => setActiveIndex(globalIdx)}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                            activeIndex === globalIdx 
                              ? 'bg-primary/5 text-primary' 
                              : 'text-dark hover:bg-gray-50'
                          }`}
                        >
                          <i className={`bi ${item.icon} text-base w-5 text-center opacity-60`}></i>
                          <span className="font-medium">{item.label}</span>
                          {item.href && (
                            <span className="ml-auto text-[10px] text-gray-400 font-mono">
                              {item.href}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-gray-100 bg-gray-50/50 text-[10px] text-gray-400 font-medium">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-[9px]">↑↓</kbd> Navigate</span>
                <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-[9px]">↵</kbd> Select</span>
                <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-[9px]">esc</kbd> Close</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
