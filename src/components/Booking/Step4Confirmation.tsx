"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useBooking } from "./BookingContext";
import { createPendingAppointment } from "@/app/actions/booking";
import { mapLeadSource } from "@/lib/leadSources";

export default function Step4Confirmation() {
  const { 
    selectedDate, 
    selectedTimeSlot, 
    patientData, 
    setCurrentStep, 
    selectedPackage, 
    selectedAddons,
    setConfirmedAppointment,
    forceNewPatient,
    forceExistingPatientId
  } = useBooking();
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [overflowData, setOverflowData] = useState<{ suggestion: string | null, error: string } | null>(null);
  
  const handleConfirm = async (forcedTimeSlot?: string | React.MouseEvent | Event) => {
    if (!termsAccepted) return;
    
    const slotToBook = typeof forcedTimeSlot === 'string' ? forcedTimeSlot : selectedTimeSlot;
    if (!selectedDate || !slotToBook || !patientData.fullName) return;

    setIsSubmitting(true);
    setError(null);
    setOverflowData(null);
    
    const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;
    const [startTime, endTime] = slotToBook.split(' - ');
    
    const packageData = selectedPackage ? {
      packageName: selectedPackage.name,
      packagePrice: selectedPackage.price,
      consultationType: selectedPackage.name,
      optionalAddons: selectedAddons,
    } : undefined;

    const searchParams = new URLSearchParams(window.location.search);
    const sourceParam = searchParams.get('source') || searchParams.get('utm_source');
    
    // Validate source using canonical mapLeadSource
    const leadSource = mapLeadSource(sourceParam);

    const analyticsData = {
      leadSource,
      utmSource: searchParams.get('utm_source') || undefined,
      utmMedium: searchParams.get('utm_medium') || undefined,
      utmCampaign: searchParams.get('utm_campaign') || undefined,
      utmContent: searchParams.get('utm_content') || undefined,
    };

    const response = await createPendingAppointment(
      dateStr, 
      startTime, 
      endTime, 
      patientData as unknown as Parameters<typeof createPendingAppointment>[3], 
      packageData,
      forceNewPatient,
      forceExistingPatientId || undefined,
      analyticsData
    );

    if (response.success && response.appointment && response.reservationToken && response.bookingReference) {
      setConfirmedAppointment({
        ...response.appointment,
        reservationToken: response.reservationToken
      } as import("@/lib/db").Appointment);
      setCurrentStep(7); // Show payment component
    } else if (response.overflow) {
      setIsSubmitting(false);
      setOverflowData({
        suggestion: response.suggestion,
        error: response.error
      });
    } else {
      setIsSubmitting(false);
      setError(response.error || "An unexpected error occurred. Please try again.");
    }
  };

  const handleAcceptOverflow = () => {
    if (overflowData?.suggestion) {
      handleConfirm(overflowData.suggestion);
    }
  };

  const formattedDate = selectedDate?.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col h-full"
    >
      <div className="text-center mb-6">
        <span className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-[10px] font-bold mb-3 uppercase tracking-wider">Step 6 of 7</span>
        <h3 className="text-2xl font-bold text-dark font-[var(--font-heading)] mb-2">Review Booking</h3>
        <p className="text-text-light text-sm">Please verify your details before payment.</p>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <div className="max-w-md mx-auto pb-6">
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-sm text-rose-600 flex items-start gap-3"
              >
                <i className="bi bi-exclamation-circle-fill text-rose-500 mt-0.5"></i>
                <p>{error}</p>
              </motion.div>
            )}
            
            {overflowData && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              >
                <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 mb-4">
                  <div className="flex items-start gap-3 mb-4">
                    <i className="bi bi-exclamation-triangle-fill text-amber-500 text-xl mt-0.5"></i>
                    <div>
                      <h4 className="font-bold text-amber-800 text-lg">Slot Unavailable</h4>
                      <p className="text-amber-700 text-sm mt-1">{overflowData.error}</p>
                    </div>
                  </div>
                  
                  {overflowData.suggestion && (
                    <div className="bg-white rounded-2xl p-4 border border-amber-100 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-amber-600 font-bold uppercase tracking-wider mb-1">Suggested Time</div>
                        <div className="font-bold text-lg text-dark">{overflowData.suggestion}</div>
                      </div>
                      <button
                        onClick={handleAcceptOverflow}
                        disabled={isSubmitting}
                        className="px-4 py-2 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 transition-all text-sm"
                      >
                        Accept
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Summary Card */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/40 overflow-hidden mb-6">
            <div className="bg-primary/5 p-6 border-b border-primary/10 flex items-start gap-4">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-primary text-xl shrink-0">
                <i className="bi bi-wallet2"></i>
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-dark text-lg leading-tight">{selectedPackage?.name || "Consultation"}</h4>
                    <p className="text-xs text-text-light mt-1">with Dt. Tejaswini</p>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-primary text-lg">₹{selectedPackage?.price || 0}</div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6 space-y-3">
              <div className="flex justify-between items-center py-1 border-b border-gray-50 pb-2">
                <div className="text-text-muted text-sm"><i className="bi bi-hash mr-2"></i> Booking Reference</div>
                <div className="font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded text-xs">Pending - Generated after payment</div>
              </div>
              <div className="flex justify-between items-center py-1">
                <div className="text-text-muted text-sm"><i className="bi bi-person mr-2"></i> Patient Name</div>
                <div className="font-semibold text-dark text-sm">{patientData.fullName}</div>
              </div>
              <div className="flex justify-between items-center py-1">
                <div className="text-text-muted text-sm"><i className="bi bi-telephone mr-2"></i> Phone</div>
                <div className="font-semibold text-dark text-sm">{patientData.phone}</div>
              </div>
              <div className="flex justify-between items-center py-1">
                <div className="text-text-muted text-sm"><i className="bi bi-envelope mr-2"></i> Email</div>
                <div className="font-semibold text-dark text-sm">{patientData.email}</div>
              </div>
              
              <div className="border-t border-gray-100 my-2"></div>
              
              <div className="flex justify-between items-center py-1">
                <div className="text-text-muted text-sm"><i className="bi bi-box mr-2"></i> Selected Package</div>
                <div className="font-semibold text-dark text-sm">{selectedPackage?.name}</div>
              </div>
              <div className="flex justify-between items-center py-1">
                <div className="text-text-muted text-sm"><i className="bi bi-tag mr-2"></i> Package Price</div>
                <div className="font-semibold text-dark text-sm">₹{selectedPackage?.price || 0}</div>
              </div>

              <div className="border-t border-gray-100 my-2"></div>

              <div className="flex justify-between items-center py-1">
                <div className="text-text-muted text-sm"><i className="bi bi-calendar3 mr-2"></i> Consultation Date</div>
                <div className="font-semibold text-dark text-sm">{formattedDate}</div>
              </div>
              <div className="flex justify-between items-center py-1">
                <div className="text-text-muted text-sm"><i className="bi bi-clock mr-2"></i> Consultation Time</div>
                <div className="font-semibold text-dark text-sm">{selectedTimeSlot}</div>
              </div>
              <div className="flex justify-between items-center py-1">
                <div className="text-text-muted text-sm"><i className="bi bi-globe mr-2"></i> Timezone</div>
                <div className="font-semibold text-dark text-sm">Asia/Kolkata (IST)</div>
              </div>
              <div className="flex justify-between items-center py-1">
                <div className="text-text-muted text-sm"><i className="bi bi-heart-pulse mr-2"></i> Doctor</div>
                <div className="font-semibold text-dark text-sm">Dt. Tejaswini</div>
              </div>
            </div>
            
            <div className="bg-gray-50 p-5 border-t border-gray-100 flex justify-between items-center">
              <span className="font-bold text-dark">Final Amount Payable</span>
              <span className="text-2xl font-bold text-primary">₹{selectedPackage?.price || 0}</span>
            </div>
          </div>
          
          {/* Terms & Medical Disclaimer */}
          <div className="bg-rose-50/50 border border-rose-100 rounded-2xl p-4 mb-6">
            <h4 className="text-xs font-bold text-rose-800 uppercase tracking-wider mb-2 flex items-center gap-2">
              <i className="bi bi-shield-exclamation text-rose-500"></i> Medical Disclaimer
            </h4>
            <p className="text-xs text-rose-700/80 leading-relaxed">
              This service provides nutritional counseling and dietary advice. It is not intended to diagnose, treat, cure, or prevent any medical disease. If you are facing a medical emergency, please visit a hospital immediately.
            </p>
          </div>

          <label className="flex items-start gap-3 cursor-pointer group">
            <div className="relative flex items-center justify-center w-5 h-5 border-2 border-gray-300 rounded mt-0.5 group-hover:border-primary transition-colors shrink-0 bg-white">
              <input
                type="checkbox"
                className="absolute opacity-0 cursor-pointer h-0 w-0"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
              />
              {termsAccepted && <i className="bi bi-check text-primary text-lg absolute"></i>}
            </div>
            <span className="text-xs text-text-muted leading-relaxed select-none">
              I agree to the <a href="/terms" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">Terms & Conditions</a>, <a href="/privacy-policy" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">Privacy Policy</a>, <a href="/cancellation-policy" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">Cancellation Policy</a>, and <a href="/refund-policy" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">Refund Policy</a>, and understand that my booking is only confirmed upon successful payment.
            </span>
          </label>

          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 mt-6 text-sm text-blue-800 flex items-start gap-3">
            <i className="bi bi-info-circle-fill text-blue-500 mt-0.5"></i>
            <p><strong>Next Step:</strong> You will be securely redirected to your detailed Medical & Dietary Health Form immediately after successful payment.</p>
          </div>

        </div>
      </div>

      <div className="mt-6 flex justify-between items-center border-t border-gray-100 pt-6">
        <button
          onClick={() => setCurrentStep(5)}
          disabled={isSubmitting}
          className="text-text-light hover:text-dark font-medium transition-colors flex items-center gap-2"
        >
          <i className="bi bi-arrow-left"></i> Back
        </button>
        <button
          onClick={handleConfirm}
          disabled={!termsAccepted || isSubmitting}
          className="px-8 py-3 bg-primary text-white rounded-full font-medium hover:bg-primary-dark transition-all flex items-center gap-2 shadow-lg hover:shadow-primary/30 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Processing booking...
            </>
          ) : (
            <>Proceed to Payment <i className="bi bi-arrow-right"></i></>
          )}
        </button>
      </div>
    </motion.div>
  );
}
