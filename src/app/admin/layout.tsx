"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-72 bg-white border-r border-gray-100 p-6 flex flex-col h-auto md:h-screen sticky top-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-20">
        <div className="mb-10 flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center font-bold text-xl shadow-inner">
            <i className="bi bi-laptop"></i>
          </div>
          <div>
            <h1 className="font-bold text-dark font-[var(--font-heading)] leading-tight text-lg">Practice CMS</h1>
            <p className="text-xs text-text-light">Tejaswini Dietitian</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 ml-2 mt-4">Overview</div>
          <Link href="/admin" className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl font-medium transition-all ${pathname === '/admin' ? 'bg-primary text-white shadow-md shadow-primary/20' : 'text-text hover:bg-gray-50'}`}>
            <i className="bi bi-grid-1x2"></i>
            Dashboard
          </Link>
          <Link href="/admin/calendar" className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl font-medium transition-all ${pathname === '/admin/calendar' ? 'bg-primary text-white shadow-md shadow-primary/20' : 'text-text hover:bg-gray-50'}`}>
            <i className="bi bi-calendar3"></i>
            Monthly Calendar
          </Link>
          
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 ml-2 mt-8">Management</div>
          <Link href="/admin/patients" className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl font-medium transition-all ${pathname === '/admin/patients' ? 'bg-primary text-white shadow-md shadow-primary/20' : 'text-text hover:bg-gray-50'}`}>
            <i className="bi bi-people"></i>
            Patients CRM
          </Link>
          <Link href="/admin/settings" className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl font-medium transition-all ${pathname === '/admin/settings' ? 'bg-primary text-white shadow-md shadow-primary/20' : 'text-text hover:bg-gray-50'}`}>
            <i className="bi bi-sliders"></i>
            Practice Settings
          </Link>
          <Link href="/admin/availability" className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl font-medium transition-all ${pathname === '/admin/availability' ? 'bg-primary text-white shadow-md shadow-primary/20' : 'text-text hover:bg-gray-50'}`}>
            <i className="bi bi-calendar-x"></i>
            Availability Manager
          </Link>
        </nav>

        <div className="mt-auto pt-6 border-t border-gray-100">
          <button onClick={() => logoutAction()} className="flex items-center gap-3 px-4 py-3.5 rounded-2xl font-medium text-rose-500 hover:bg-rose-50 hover:text-rose-600 w-full transition-all">
            <i className="bi bi-box-arrow-right"></i>
            Secure Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <h2 className="font-bold text-dark hidden md:block">Practice Admin</h2>
          </div>
          <div className="flex items-center gap-4">
            <Link 
              href="/" 
              className="text-sm font-medium text-text-muted hover:text-primary transition-colors flex items-center gap-2"
              target="_blank"
            >
              <i className="bi bi-box-arrow-up-right"></i> Back to Website
            </Link>
            <div className="w-px h-6 bg-gray-200"></div>
            <button 
              onClick={() => logoutAction()} 
              className="text-sm font-medium text-rose-500 hover:text-rose-700 transition-colors flex items-center gap-2"
            >
              <i className="bi bi-power"></i> Sign Out
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
