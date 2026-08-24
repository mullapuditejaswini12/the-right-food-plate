"use client";

import { useState } from "react";
import { forgotPasswordAction } from "@/app/actions/auth";
import Link from "next/link";
import { motion } from "framer-motion";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage("");
    setError("");

    try {
      const result = await forgotPasswordAction(email);
      if (result.success) {
        setMessage(result.message || "Email sent successfully");
      } else {
        setError(result.error || "An error occurred");
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-[32px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
            <i className="bi bi-envelope"></i>
          </div>
          <h1 className="text-2xl font-bold font-[var(--font-heading)] text-dark mb-2">Forgot Password</h1>
          <p className="text-text-light text-sm">Enter your admin email address to receive a secure password reset link.</p>
        </div>

        {message && (
          <div className="bg-green-50 border border-green-100 text-green-700 p-4 rounded-xl text-sm mb-6 font-medium">
            <i className="bi bi-check-circle mr-2"></i>
            {message}
          </div>
        )}

        {error && (
          <div className="bg-rose-50 border border-rose-100 text-rose-700 p-4 rounded-xl text-sm mb-6 font-medium">
            <i className="bi bi-exclamation-circle mr-2"></i>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-dark mb-2">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary outline-none transition-all"
              placeholder="admin@example.com"
            />
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting || !email}
            className="w-full py-4 bg-dark text-white rounded-xl font-bold hover:bg-primary transition-colors disabled:opacity-50 active:scale-[0.98]"
          >
            {isSubmitting ? "Sending..." : "Send Reset Link"}
          </button>

          <div className="text-center pt-4 border-t border-gray-100 mt-6">
            <Link href="/admin/login" className="text-sm font-bold text-primary hover:text-dark transition-colors">
              <i className="bi bi-arrow-left mr-1"></i> Back to Login
            </Link>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
