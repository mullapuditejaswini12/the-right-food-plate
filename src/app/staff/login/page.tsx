"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { loginAction } from "@/app/actions/auth";

export default function StaffLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Uses the exact same secure auth as Admin
    const res = await loginAction(password);
    
    if (res.success) {
      router.push("/admin"); // Redirect directly to admin dashboard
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
        className="bg-white p-8 sm:p-10 rounded-[32px] shadow-2xl shadow-gray-200/50 max-w-md w-full border border-gray-100"
      >
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center text-primary text-3xl mx-auto mb-6 shadow-inner shadow-white/50">
            <i className="bi bi-people-fill"></i>
          </div>
          <h2 className="text-3xl font-bold font-[var(--font-heading)] text-dark">Staff Access</h2>
          <p className="text-text-light text-sm mt-2">Practice Management System</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="mb-6">
            <label className="block text-sm font-medium text-dark mb-2 ml-1">Password</label>
            <input
              type="password"
              placeholder="Enter staff password"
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
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-dark text-white py-4 rounded-2xl font-medium hover:bg-primary transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>Secure Login <i className="bi bi-arrow-right"></i></>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
