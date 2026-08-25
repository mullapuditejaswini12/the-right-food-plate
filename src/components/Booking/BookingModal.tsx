"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useBooking } from "./BookingContext";
import Step1PatientDetails from "./Step1PatientDetails";

import Step1DateSelection from "./Step1DateSelection";
import Step2TimeSelection from "./Step2TimeSelection";
import Step2bGoogleAuth from "./Step2bGoogleAuth";
import Step3PackageSelection from "./Step3PackageSelection";
import Step4Confirmation from "./Step4Confirmation";
import Step8Payment from "./Step8Payment";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

function ModalContent() {
  const { isOpen, setIsOpen, currentStep, confirmedAppointment, selectedPackage } = useBooking();
  const pathname = usePathname() || '';

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  // Prevent BookingModal from hijacking the standalone invoice payment page
  if (pathname.startsWith('/pay')) return null;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      >
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-dark/60 backdrop-blur-md"
          onClick={() => !confirmedAppointment && setIsOpen(false)}
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative w-full max-w-3xl bg-[#fcfdfc] rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-white z-10 relative">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                T
              </div>
              <div>
                <h3 className="font-bold text-dark font-[var(--font-heading)] leading-tight">Book Consultation</h3>
                <p className="text-xs text-text-light">Dietitian M. Tejaswini</p>
              </div>
            </div>
            
            {!confirmedAppointment && (
              <button 
                onClick={() => setIsOpen(false)}
                className="w-10 h-10 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-text-muted hover:text-dark transition-colors"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            )}
          </div>

          {/* Selected Package Banner */}
          {!confirmedAppointment && selectedPackage && currentStep > 1 && (
            <div className="bg-primary/5 px-6 py-4 flex justify-between items-center border-b border-primary/10">
              <div>
                <div className="text-xs text-primary font-bold uppercase tracking-wider mb-1">Selected Package</div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-dark">{selectedPackage.name}</span>
                  <span className="text-sm font-medium text-text-muted hidden sm:inline">• ₹{selectedPackage.price}</span>
                </div>
              </div>
            </div>
          )}

          {/* Progress Indicator */}
          {!confirmedAppointment && (
            <div className="bg-gray-50 border-b border-gray-100 px-6 py-3 flex justify-between items-center relative overflow-hidden hidden sm:flex">
              {/* Progress Line Background */}
              <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 -z-0"></div>
              {/* Active Progress Line */}
              <motion.div 
                className="absolute top-1/2 left-0 h-0.5 bg-primary -z-0"
                initial={{ width: "10%" }}
                animate={{ width: `${((currentStep - 1) * (100 / 5)) + 10}%` }}
                transition={{ duration: 0.3 }}
              />

              {[
                { step: 1, label: "Auth" },
                { step: 2, label: "Date" },
                { step: 3, label: "Time" },
                { step: 4, label: "Patient" },
                { step: 5, label: "Package" },
                { step: 6, label: "Review" },
                { step: 7, label: "Payment" }
              ].map((s) => (
                <div key={s.step} className="flex flex-col items-center gap-1 z-10 bg-gray-50 px-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${currentStep >= s.step ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-400'}`}>
                    {s.step}
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider hidden sm:block ${currentStep >= s.step ? 'text-primary' : 'text-gray-400'}`}>
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Content Area */}
          <div className="flex-1 p-6 sm:p-8 overflow-y-auto relative">
            <AnimatePresence mode="wait">
              {currentStep === 1 && <Step2bGoogleAuth key="step1" />}
              {currentStep === 2 && <Step1DateSelection key="step2" />}
              {currentStep === 3 && <Step2TimeSelection key="step3" />}
              {currentStep === 4 && <Step1PatientDetails key="step4" />}
              {currentStep === 5 && <Step3PackageSelection key="step5" />}
              {currentStep === 6 && <Step4Confirmation key="step6" />}
              {currentStep === 7 && <Step8Payment key="step7" />}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default ModalContent;
