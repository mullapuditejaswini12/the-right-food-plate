"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { loginAction } from "@/app/actions/auth";

function ErrorHandler({ setError }: { setError: (msg: string) => void }) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const errorParam = searchParams.get("error");
    if (errorParam) {
      if (errorParam === "unauthorized_google_account") {
        setError("This Google account is not authorized for administrator access.");
      } else if (errorParam === "invalid_state") {
        setError("Security validation failed. Please try again.");
      } else {
        setError("Google authentication failed. Please try again.");
      }
      
      // Clean up the URL to prevent error from sticking around on refresh
      window.history.replaceState({}, '', '/admin/login');
    }
  }, [searchParams, setError]);

  return null;
}

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const res = await loginAction(username, password);
    
    if (res.success) {
      router.push("/admin");
    } else {
      setError(res.error || "Login failed");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 sm:p-10 rounded-[32px] shadow-2xl shadow-gray-200/50 max-w-md w-full border border-gray-100 hover:-translate-y-1 hover:shadow-lg transition-all duration-200"
      >
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center text-primary text-3xl mx-auto mb-6 shadow-inner shadow-white/50">
            <i className="bi bi-shield-lock-fill"></i>
          </div>
          <h2 className="text-3xl font-bold font-[var(--font-heading)] text-dark">Admin Access</h2>
          <p className="text-text-light text-sm mt-2">Practice Management System</p>
        </div>

        <Suspense fallback={null}>
          <ErrorHandler setError={setError} />
        </Suspense>

        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-dark mb-2 ml-1">Username</label>
            <input
              type="text"
              placeholder="Enter administrative username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-5 py-3.5 rounded-2xl border border-gray-200 focus:border-primary bg-gray-50/50 focus:bg-white outline-none transition-all shadow-sm"
              disabled={isLoading}
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium text-dark mb-2 ml-1">Password</label>
            <input
              type="password"
              placeholder="Enter administrative password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-3.5 rounded-2xl border border-gray-200 focus:border-primary bg-gray-50/50 focus:bg-white outline-none transition-all shadow-sm"
              disabled={isLoading}
            />
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-rose-500 text-xs mt-2 ml-1">
                {error}
              </motion.p>
            )}
            <div className="mt-2 flex justify-end">
              <Link 
                href="/admin/forgot-password" 
                className="text-sm text-text-light hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 rounded px-1"
              >
                Forgot password?
              </Link>
            </div>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-dark text-white py-4 rounded-2xl font-medium hover:bg-primary transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>Secure Login <i className="bi bi-arrow-right"></i></>
            )}
          </button>
        </form>

        <div className="mt-8 flex items-center justify-center gap-4">
          <div className="h-px bg-gray-200 flex-1"></div>
          <span className="text-xs text-text-muted font-medium uppercase tracking-wider">OR</span>
          <div className="h-px bg-gray-200 flex-1"></div>
        </div>

        <div className="mt-8">
          <a
            href="/api/admin/calendar/auth"
            className="w-full bg-white border border-gray-200 text-dark py-4 rounded-2xl font-medium hover:bg-gray-50 transition-all flex items-center justify-center gap-3 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none shadow-sm"
          >
            <i className="bi bi-google text-blue-600 text-lg"></i>
            Sign in with Google
          </a>
        </div>
      </motion.div>
    </div>
  );
}
