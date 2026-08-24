"use client";

import { useState, Suspense } from "react";
import { resetPasswordAction } from "@/app/actions/auth";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const token = searchParams?.get("token") || "";
  const email = searchParams?.get("email") || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  if (!token || !email) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
          <i className="bi bi-x-circle"></i>
        </div>
        <h2 className="text-xl font-bold mb-2">Invalid Reset Link</h2>
        <p className="text-text-light text-sm mb-6">The password reset link is missing or malformed.</p>
        <Link href="/admin/forgot-password" className="px-6 py-3 bg-dark text-white rounded-xl font-bold hover:bg-primary transition-colors inline-block">
          Request New Link
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
          <i className="bi bi-check-circle"></i>
        </div>
        <h2 className="text-xl font-bold mb-2">Password Reset Successful</h2>
        <p className="text-text-light text-sm mb-6">Your admin password has been securely updated. All previous sessions have been invalidated.</p>
        <Link href="/admin/login" className="px-6 py-3 bg-dark text-white rounded-xl font-bold hover:bg-primary transition-colors inline-block">
          Proceed to Login
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const result = await resetPasswordAction(token, email, newPassword);
      if (result.success) {
        setSuccess(true);
      } else {
        setError(result.error || "Failed to reset password");
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
          <i className="bi bi-shield-lock"></i>
        </div>
        <h1 className="text-2xl font-bold font-[var(--font-heading)] text-dark mb-2">Secure Reset</h1>
        <p className="text-text-light text-sm">Enter a new password for {email}</p>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-100 text-rose-700 p-4 rounded-xl text-sm mb-6 font-medium">
          <i className="bi bi-exclamation-circle mr-2"></i>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-bold text-dark mb-2">New Password</label>
          <input 
            type="password" 
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            required
            minLength={8}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary outline-none transition-all"
            placeholder="Min 8 characters"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-dark mb-2">Confirm New Password</label>
          <input 
            type="password" 
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            required
            minLength={8}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary outline-none transition-all"
            placeholder="Confirm password"
          />
        </div>

        <button 
          type="submit" 
          disabled={isSubmitting || !newPassword || !confirmPassword}
          className="w-full py-4 bg-dark text-white rounded-xl font-bold hover:bg-primary transition-colors disabled:opacity-50 active:scale-[0.98]"
        >
          {isSubmitting ? "Resetting..." : "Reset Password"}
        </button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-[32px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
      >
        <Suspense fallback={<div className="text-center py-8">Loading secure environment...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </motion.div>
    </div>
  );
}
