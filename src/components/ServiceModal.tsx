"use client";

import { useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import MagneticButton from "./MagneticButton";

export interface ModalData {
  title: string;
  icon: string;
  description: string;
  whoItsFor: string[];
  benefits: string[];
  whatsIncluded: string[];
  faqs: { question: string; answer: string }[];
}

interface ServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ModalData | null;
}

export default function ServiceModal({ isOpen, onClose, data }: ServiceModalProps) {
  // Handle ESC key press
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") onClose();
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  if (!data) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6 sm:px-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-dark/40 backdrop-blur-sm cursor-pointer"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-2xl max-h-full overflow-y-auto bg-white rounded-3xl shadow-2xl custom-scrollbar"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-md border-b border-gray-100 p-6 sm:p-8 flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <i className={`bi ${data.icon} text-3xl text-primary`} />
                </div>
                <div>
                  <h2 id="modal-title" className="text-2xl font-bold font-[var(--font-heading)] text-dark">
                    {data.title}
                  </h2>
                  <p className="text-sm text-primary font-medium mt-1">Online Consultation Service</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-500 hover:text-dark transition-colors"
                aria-label="Close modal"
              >
                <i className="bi bi-x-lg text-lg" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8 space-y-8">
              {/* Description */}
              <div>
                <p className="text-text-body leading-relaxed text-lg">{data.description}</p>
              </div>

              {/* Who it's for */}
              {data.whoItsFor.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-dark mb-4 flex items-center gap-2">
                    <i className="bi bi-person-check text-primary" /> Who is this for?
                  </h3>
                  <ul className="space-y-2">
                    {data.whoItsFor.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-text-body">
                        <i className="bi bi-check2 text-primary mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Benefits */}
              {data.benefits.length > 0 && (
                <div className="bg-primary/5 p-6 rounded-2xl border border-primary/10">
                  <h3 className="text-lg font-bold text-dark mb-4 flex items-center gap-2">
                    <i className="bi bi-stars text-primary" /> Key Benefits
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {data.benefits.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-text-body text-sm font-medium">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* What's Included */}
              {data.whatsIncluded.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-dark mb-4 flex items-center gap-2">
                    <i className="bi bi-box-seam text-primary" /> What&apos;s Included
                  </h3>
                  <ul className="space-y-3">
                    {data.whatsIncluded.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
                        <i className="bi bi-arrow-right-short text-primary text-xl" />
                        <span className="text-text-body">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* FAQs */}
              {data.faqs.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-dark mb-4 flex items-center gap-2">
                    <i className="bi bi-question-circle text-primary" /> Frequently Asked Questions
                  </h3>
                  <div className="space-y-4">
                    {data.faqs.map((faq, idx) => (
                      <div key={idx} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                        <h4 className="font-semibold text-dark mb-2 text-sm">{faq.question}</h4>
                        <p className="text-text-light text-sm">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 z-10 bg-white/90 backdrop-blur-md border-t border-gray-100 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-text-light text-center sm:text-left">
                Ready to transform your health?
              </p>
              <div onClick={onClose}>
                <MagneticButton openBookingModal={true} variant="primary">
                  Book Consultation Now
                </MagneticButton>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
