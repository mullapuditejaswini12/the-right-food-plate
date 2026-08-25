"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { AdminUIProvider } from "@/components/Admin/UI/AdminUIContext";
import CommandPalette from "@/components/Admin/UI/CommandPalette";
import { motion } from "framer-motion";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile menu on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [mobileMenuOpen]);

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  // P0-8: Dynamic header breadcrumb
  let pageTitle = "Practice Admin";
  if (pathname === '/admin') pageTitle = "Dashboard";
  else if (pathname.startsWith('/admin/appointments')) pageTitle = "Appointment Details";
  else if (pathname === '/admin/patients') pageTitle = "Patients CRM";
  else if (pathname.startsWith('/admin/patients/')) pageTitle = "Patient Profile";
  else if (pathname.startsWith('/admin/calendar')) pageTitle = "Monthly Calendar";
  else if (pathname.startsWith('/admin/availability')) pageTitle = "Availability Manager";
  else if (pathname.startsWith('/admin/settings')) pageTitle = "Practice Settings";


  const navLinks = [
    { href: '/admin', label: 'Dashboard', icon: 'bi-grid-1x2', section: 'Overview', match: (p: string) => p === '/admin' || p.startsWith('/admin/appointments') },
    { href: '/admin/calendar', label: 'Monthly Calendar', icon: 'bi-calendar3', section: 'Overview', match: (p: string) => p.startsWith('/admin/calendar') },
    { href: '/admin/patients', label: 'Patients CRM', icon: 'bi-people', section: 'Management', match: (p: string) => p.startsWith('/admin/patients') },
    { href: '/admin/settings', label: 'Practice Settings', icon: 'bi-sliders', section: 'Management', match: (p: string) => p.startsWith('/admin/settings') },
    { href: '/admin/availability', label: 'Availability Manager', icon: 'bi-calendar-x', section: 'Management', match: (p: string) => p.startsWith('/admin/availability') },
  ];

  return (
    <AdminUIProvider>
      <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
        {/* Mobile Overlay */}
        {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/20 z-20 lg:hidden" onClick={() => setMobileMenuOpen(false)}></div>
      )}

      {/* Sidebar */}
      <aside className={`w-72 bg-white border-r border-gray-100 p-6 flex flex-col h-screen fixed lg:sticky top-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-30 transition-transform duration-300 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="mb-10 flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center font-bold text-xl shadow-inner">
            <i className="bi bi-laptop"></i>
          </div>
          <div>
            <h1 className="font-bold text-dark font-[var(--font-heading)] leading-tight text-lg">Practice CMS</h1>
            <p className="text-xs text-text-light">Tejaswini Dietitian</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 ml-2 mt-4">Overview</div>
          {navLinks.filter(l => l.section === 'Overview').map(link => {
            const isActive = link.match(pathname);
            return (
              <Link
                key={link.href}
                onClick={() => setMobileMenuOpen(false)}
                href={link.href}
                className={`relative flex items-center gap-3 px-4 py-3.5 rounded-2xl font-medium transition-all ${isActive ? 'text-white' : 'text-text hover:bg-gray-50'}`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 bg-primary rounded-2xl shadow-md shadow-primary/20"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-3">
                  <i className={`bi ${link.icon}`}></i>
                  {link.label}
                </span>
              </Link>
            );
          })}
          
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 ml-2 mt-8">Management</div>
          {navLinks.filter(l => l.section === 'Management').map(link => {
            const isActive = link.match(pathname);
            return (
              <Link
                key={link.href}
                onClick={() => setMobileMenuOpen(false)}
                href={link.href}
                className={`relative flex items-center gap-3 px-4 py-3.5 rounded-2xl font-medium transition-all ${isActive ? 'text-white' : 'text-text hover:bg-gray-50'}`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 bg-primary rounded-2xl shadow-md shadow-primary/20"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-3">
                  <i className={`bi ${link.icon}`}></i>
                  {link.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="bg-white border-b border-gray-100 px-4 md:px-6 py-4 flex flex-wrap justify-between items-center gap-y-3 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-10 h-10 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors shrink-0"
            >
              <i className="bi bi-list text-2xl"></i>
            </button>
            <h2 className="font-bold text-dark text-lg">{pageTitle}</h2>
          </div>
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap ml-auto">
              <button
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-xs text-gray-400 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 hover:text-gray-600 transition-colors active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none shrink-0"
                onClick={() => {
                  const ev = new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true });
                  window.dispatchEvent(ev);
                }}
              >
                <i className="bi bi-search"></i>
                <span className="font-medium">Search</span>
                <kbd className="ml-1 px-1.5 py-0.5 bg-gray-200 rounded text-[9px] font-bold">⌘K</kbd>
              </button>
              <Link 
                href="/" 
                className="text-sm font-medium text-text-muted hover:text-primary transition-colors flex items-center gap-2"
                target="_blank"
              >
                <i className="bi bi-box-arrow-up-right"></i>
                <span className="hidden sm:inline">Website</span>
              </Link>
              <div className="w-px h-6 bg-gray-200"></div>
              <button 
                onClick={() => logoutAction()} 
                className="text-sm font-medium text-rose-500 hover:text-rose-700 transition-colors flex items-center gap-2 active:scale-[0.97]"
                aria-label="Sign out"
              >
                <i className="bi bi-power"></i>
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
    <CommandPalette />
    </AdminUIProvider>
  );
}
