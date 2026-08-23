"use client";

import { motion } from "framer-motion";
import { useBooking, BookingStep } from "./BookingContext";
import { useEffect, useState } from "react";
import { getUserSessionAction, getUserPatientAction } from "@/app/actions/auth";

export default function Step3GoogleAuth() {
  const { setCurrentStep, patientData, setPatientData } = useBooking();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function checkAuth() {
      try {
        const session = await getUserSessionAction();
        
        if (session) {
          // User is logged in via Google
          if (session.patientId) {
            // Already linked to a patient record, fetch it
            const patient = await getUserPatientAction();
            if (patient) {
              setPatientData(patient);
              setCurrentStep(2 as BookingStep); // Proceed to Date Selection
              return;
            }
          }
          
          // Logged in but NO patient record (or failed to fetch). Proceed to Date selection.
          // Set email from session to prefill
          setPatientData({
            ...patientData,
            email: session.email,
          });
          setCurrentStep(2 as BookingStep); // Proceed to Date Selection
        } else {
          // Not logged in. Stop loading and show login button.
          setIsLoading(false);
          
          // Check for URL error parameters
          const params = new URLSearchParams(window.location.search);
          const err = params.get('auth_error');
          if (err) {
            if (err === 'cancelled') setError("Login cancelled.");
            else setError("Authentication failed. Please try again.");
          }
        }
      } catch (e) {
        console.error("Auth check failed:", e);
        setIsLoading(false);
      }
    }
    checkAuth();
  }, [setCurrentStep, setPatientData]);

  const handleGoogleLogin = () => {
    // Preserve current url/hash in state so we come back to the modal
    const currentUrl = window.location.pathname + window.location.search + window.location.hash;
    window.location.href = `/api/auth/google/login?redirect=${encodeURIComponent(currentUrl)}`;
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
        <p className="text-text-muted">Securing your session...</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="max-w-md mx-auto py-8"
    >
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-dark mb-2">Sign In to Continue</h3>
        <p className="text-text-muted">
          Please authenticate with Google to secure your booking and manage your appointments.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-center text-sm font-medium">
          {error}
        </div>
      )}

      <button
        onClick={handleGoogleLogin}
        className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-200 hover:border-primary hover:bg-primary/5 text-dark font-medium py-4 px-6 rounded-2xl transition-all duration-300 group shadow-sm hover:shadow-md"
      >
        <svg className="w-6 h-6" viewBox="0 0 24 24">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
        Continue with Google
      </button>
      
      <p className="text-center text-xs text-text-muted mt-6">
        We only request access to your email and basic profile. We will never post on your behalf.
      </p>
    </motion.div>
  );
}
