/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useBooking } from "./BookingContext";
import { load } from '@cashfreepayments/cashfree-js';
import { createPaymentIntent, verifyCashfreePaymentAction } from "@/app/actions/booking";
import { useRouter } from "next/navigation";

export default function Step8Payment() {
  const {
    selectedDate,
    patientData,
    setCurrentStep,
    confirmedAppointment,
    setConfirmedAppointment,
    resetBooking,
    setIsOpen,
    selectedPackage
  } = useBooking();

  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePayment = async () => {
    if (!confirmedAppointment) {
      setError("No pending appointment found. Please go back and try again.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Step 1: Create Real Payment Intent
      const intentRes = await createPaymentIntent(confirmedAppointment.id);
      if (!intentRes.success) {
         setError(intentRes.error || "Failed to create payment intent.");
         setIsSubmitting(false);
         return;
      }

      // Step 2: Initialize Cashfree SDK
      const cashfree = await load({
        mode: "sandbox" // Ensure this matches CASHFREE_ENVIRONMENT in a real app, hardcoded here for sandbox migration as requested
      });

      // Step 3: Open Cashfree Checkout Modal
      const checkoutOptions = {
        paymentSessionId: intentRes.paymentSessionId as string,
        redirectTarget: '_modal'
      };

      cashfree.checkout(checkoutOptions).then(async (result: any) => {
        if (result.error) {
          setIsSubmitting(false);
          setError(`Payment incomplete: ${result.error.message || 'User closed the popup'}`);
          return;
        }

        if (result.redirect) {
          // If redirected, the backend webhook or return URL will handle fulfillment.
          setIsSubmitting(false);
          return;
        }

        if (result.paymentDetails) {
          // Step 4: Server-Side Verification
          const verifyRes = await verifyCashfreePaymentAction(intentRes.orderId as string);

          setIsSubmitting(false);
          if (verifyRes.success) {
            const token = (confirmedAppointment as any).reservationToken;
            setConfirmedAppointment({ ...confirmedAppointment, status: 'Booked', paymentStatus: 'Paid' });
            router.push(`/patient-intake?token=${token}&apptId=${confirmedAppointment.id}`);
          } else {
            setError(verifyRes.error || "Payment verification failed.");
          }
        }
      });
    } catch (e: any) {
      console.error(e);
      setError("An unexpected error occurred during checkout.");
      setIsSubmitting(false);
    }
  };

  const formattedDate = selectedDate?.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  // Success UI
  if (confirmedAppointment && confirmedAppointment.paymentStatus === 'Paid') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center h-full text-center py-8"
      >
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 relative">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
          >
            <i className="bi bi-check-lg text-4xl text-green-600"></i>
          </motion.div>
          <motion.div className="absolute inset-0 border-4 border-green-200 rounded-full"
            initial={{ opacity: 1, scale: 1 }}
            animate={{ opacity: 0, scale: 1.5 }}
            transition={{ duration: 1 }}
          />
        </div>

        <h3 className="text-3xl font-bold text-dark font-[var(--font-heading)] mb-2">Booking Confirmed!</h3>
        <p className="text-text-light mb-8 max-w-sm">
          Payment successful. Your consultation with Dt. Tejaswini has been securely booked.
        </p>

        <div className="glass-subtle w-full rounded-2xl p-6 mb-8 text-left border border-green-100 space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-gray-100">
            <span className="text-text-muted text-sm">Booking Reference</span>
            <span className="font-mono font-bold text-dark">{confirmedAppointment.bookingReference || confirmedAppointment.bookingId || confirmedAppointment.id}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-text-muted text-sm">Payment Status</span>
            <span className="font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-md text-xs border border-green-200">
              {confirmedAppointment.paymentStatus}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-text-muted text-sm">Exact Time</span>
            <span className="font-semibold text-dark bg-gray-50 px-2 py-1 rounded-md">{confirmedAppointment.startTime} - {confirmedAppointment.endTime}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-text-muted text-sm">Date</span>
            <span className="font-semibold text-dark">{formattedDate}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-text-muted text-sm">Package</span>
            <span className="font-semibold text-primary">{confirmedAppointment.packageName || "Consultation"}</span>
          </div>
        </div>

        <div className="flex gap-4 text-xs text-text-light justify-center mb-8">
          <span className="flex items-center gap-1"><i className="bi bi-envelope-check text-primary text-base"></i> Email Sent</span>
          <span className="flex items-center gap-1"><i className="bi bi-whatsapp text-green-500 text-base"></i> WhatsApp</span>
          <span className="flex items-center gap-1"><i className="bi bi-calendar-event text-blue-500 text-base"></i> Calendar</span>
        </div>

        <button
          onClick={() => {
            setIsOpen(false);
            router.push(`/patient-intake?token=${confirmedAppointment.reservationToken || confirmedAppointment.id}&apptId=${confirmedAppointment.id}`);
            setTimeout(resetBooking, 500);
          }}
          className="px-8 py-3 bg-dark text-white rounded-full font-medium hover:bg-primary transition-all w-full flex justify-center items-center gap-2 shadow-lg"
        >
          Continue to Health Form <i className="bi bi-arrow-right"></i>
        </button>
      </motion.div>
    );
  }

  // OVERFLOW UI
  // We no longer have the Overflow view here,
  // because that logic is now handled in Step4Confirmation.

  // Payment UI
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col h-full"
    >
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-4 shadow-sm border border-green-200">
          <i className="bi bi-shield-lock text-2xl"></i>
        </div>
        <h3 className="text-2xl font-bold text-dark font-[var(--font-heading)] mb-2">Secure Checkout</h3>
        <p className="text-text-light text-sm">Complete your payment to confirm the appointment.</p>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <div className="max-w-md mx-auto pb-6">

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-rose-50 text-rose-600 p-4 rounded-xl mb-6 flex gap-3 text-sm border border-rose-100"
              >
                <i className="bi bi-exclamation-triangle-fill text-rose-500 mt-0.5"></i>
                <div>
                  <strong className="block mb-1">Payment Failed</strong>
                  {error}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Payment Simulation Card */}
          <div className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden mb-6">
            <div className="bg-[#0B1221] p-6 text-white text-center flex flex-col items-center relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <i className="bi bi-credit-card-2-front text-6xl"></i>
              </div>
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-4 text-3xl z-10 backdrop-blur-md">
                <i className="bi bi-shield-lock text-white"></i>
              </div>
              <h4 className="text-sm text-gray-400 uppercase tracking-wider mb-1 z-10">Total to Pay</h4>
              <div className="text-4xl font-bold z-10">₹{selectedPackage?.price || 0}</div>
            </div>

            <div className="p-6">
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-800 mb-6 flex items-start gap-3">
                <i className="bi bi-info-circle-fill text-blue-500 mt-0.5"></i>
                <p>Clicking the button below will open the secure Cashfree checkout.</p>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-muted">Package:</span>
                  <span className="font-semibold">{selectedPackage?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Name:</span>
                  <span className="font-semibold">{patientData.fullName}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="mt-6 flex justify-between items-center border-t border-gray-100 pt-6">
        <button
          onClick={() => setCurrentStep(5)}
          disabled={isSubmitting}
          className="text-text-light hover:text-dark font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          <i className="bi bi-arrow-left"></i> Back
        </button>
        <button
          onClick={handlePayment}
          disabled={isSubmitting}
          className="px-8 py-3 bg-dark text-white rounded-full font-bold hover:bg-[#0B1221] transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed min-w-[200px]"
        >
          {isSubmitting ? (
            <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing...</>
          ) : (
            <>Pay ₹{selectedPackage?.price || 0}</>
          )}
        </button>
      </div>
    </motion.div>
  );
}
