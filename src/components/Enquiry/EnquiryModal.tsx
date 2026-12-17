"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useEnquiry } from "./EnquiryContext";
import { config } from "@/lib/config";

const ENQUIRY_CATEGORIES = [
  "Weight Management",
  "Diabetes Nutrition",
  "PCOS Nutrition",
  "Thyroid Nutrition",
  "Pregnancy Nutrition",
  "Diet Planning",
  "Other Enquiry",
];

const MAX_NAME_LENGTH = 100;
const MAX_MESSAGE_LENGTH = 2000;

interface FormData {
  fullName: string;
  phone: string;
  email: string;
  category: string;
  message: string;
  _website: string; // honeypot
}

interface FormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  category?: string;
  message?: string;
}

type SubmitStatus = "idle" | "submitting" | "success" | "error";

export default function EnquiryModal() {
  const { isOpen, setIsOpen } = useEnquiry();
  const formRef = useRef<HTMLFormElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    phone: "",
    email: "",
    category: "",
    message: "",
    _website: "", // honeypot — must stay empty
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [showWhatsAppFallback, setShowWhatsAppFallback] = useState(false);

  const rawNumber = config.business.whatsappNumber;
  const whatsappNumber = rawNumber ? rawNumber.replace(/\D/g, "") : "";

  // Focus management: focus the close button when modal opens
  useEffect(() => {
    if (isOpen) {
      // Small delay to let the animation start
      const timer = setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Handle Escape key to close
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape" && isOpen) {
      setIsOpen(false);
      if (status === "success") {
        setStatus("idle");
      }
    }
  }, [isOpen, setIsOpen, status]);

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Trap focus inside the modal
  useEffect(() => {
    if (!isOpen) return;
    
    const modal = modalRef.current;
    if (!modal) return;

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      
      const focusable = modal.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleTab);
    return () => document.removeEventListener("keydown", handleTab);
  }, [isOpen]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = "Name must be at least 2 characters.";
    } else if (formData.fullName.trim().length > MAX_NAME_LENGTH) {
      newErrors.fullName = `Name must be less than ${MAX_NAME_LENGTH} characters.`;
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (!/^[+]?[\d\s\-()]{7,15}$/.test(formData.phone.trim())) {
      newErrors.phone = "Please enter a valid phone number.";
    }

    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!formData.category) {
      newErrors.category = "Please select an enquiry category.";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Please enter your message.";
    } else if (formData.message.trim().length < 10) {
      newErrors.message = "Message must be at least 10 characters.";
    } else if (formData.message.trim().length > MAX_MESSAGE_LENGTH) {
      newErrors.message = `Message must be less than ${MAX_MESSAGE_LENGTH} characters.`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear field error on change
    if (field in errors && errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (status === "submitting") return; // Prevent duplicate submissions

    setStatus("submitting");
    setErrorMessage("");
    setShowWhatsAppFallback(false);

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim() || undefined,
          category: formData.category,
          message: formData.message.trim(),
          _website: formData._website, // honeypot
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setStatus("success");
        setFormData({ fullName: "", phone: "", email: "", category: "", message: "", _website: "" });
      } else if (res.status === 503 || data.whatsappFallback) {
        // Email is not configured or delivery failed — show WhatsApp fallback
        setStatus("error");
        setShowWhatsAppFallback(true);
        setErrorMessage(data.error || "Email delivery is currently unavailable. Please contact us via WhatsApp.");
      } else {
        setStatus("error");
        setShowWhatsAppFallback(true);
        setErrorMessage(data.error || "Failed to send enquiry. Please try again or contact us via WhatsApp.");
      }
    } catch {
      setStatus("error");
      setShowWhatsAppFallback(true);
      setErrorMessage("Network error. Please check your connection or contact us via WhatsApp.");
    }
  };

  const handleSendWhatsApp = () => {
    if (!validateForm()) return;
    if (!whatsappNumber) return;

    const lines = [
      `*New Enquiry*`,
      ``,
      `*Name:* ${formData.fullName.trim()}`,
      `*Phone:* ${formData.phone.trim()}`,
      formData.email.trim() ? `*Email:* ${formData.email.trim()}` : "",
      `*Category:* ${formData.category}`,
      `*Message:* ${formData.message.trim()}`,
    ].filter(Boolean);

    const whatsappMessage = encodeURIComponent(lines.join("\n"));
    window.open(`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`, "_blank", "noopener,noreferrer");
  };

  const handleClose = () => {
    setIsOpen(false);
    if (status === "success") {
      setStatus("idle");
      setShowWhatsAppFallback(false);
    }
  };

  const inputClass = (field: keyof FormErrors) =>
    `w-full px-4 py-3 rounded-2xl border text-sm bg-white transition-all duration-200 outline-none focus:ring-2 ${
      errors[field]
        ? "border-red-300 focus:ring-red-200 focus:border-red-400"
        : "border-gray-200 focus:ring-primary/20 focus:border-primary"
    }`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[5000] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Send an Enquiry"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-dark/40 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            ref={modalRef}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3, ease: [0.25, 0.4, 0.25, 1] }}
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            {/* Header */}
            <div className="bg-gradient-to-br from-primary/5 to-accent/5 px-6 sm:px-8 py-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-dark font-[var(--font-heading)]">
                    Send an Enquiry
                  </h2>
                  <p className="text-sm text-text-muted mt-1">
                    We&apos;ll get back to you within 24 hours.
                  </p>
                </div>
                <button
                  ref={closeButtonRef}
                  onClick={handleClose}
                  className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-text-muted hover:text-dark transition-colors"
                  aria-label="Close enquiry form"
                >
                  <i className="bi bi-x-lg text-sm" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6">
              {status === "success" ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center py-8"
                >
                  <div className="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center mb-4">
                    <i className="bi bi-check-lg text-3xl text-green-600" />
                  </div>
                  <h3 className="text-xl font-bold text-dark mb-2 font-[var(--font-heading)]">
                    Enquiry Sent Successfully!
                  </h3>
                  <p className="text-text-muted text-sm mb-6">
                    Thank you for reaching out. {config.business.dietitianName} will respond to your enquiry shortly.
                  </p>
                  <button
                    onClick={handleClose}
                    className="px-6 py-3 gradient-primary text-white rounded-full font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
                  >
                    Close
                  </button>
                </motion.div>
              ) : (
                <form ref={formRef} onSubmit={handleSubmitEmail} noValidate className="space-y-4">
                  {/* Honeypot — hidden from humans, visible to bots */}
                  <div className="absolute -left-[9999px]" aria-hidden="true" tabIndex={-1}>
                    <label htmlFor="enquiry-website">Website</label>
                    <input
                      id="enquiry-website"
                      type="text"
                      name="_website"
                      value={formData._website}
                      onChange={(e) => handleChange("_website", e.target.value)}
                      autoComplete="off"
                      tabIndex={-1}
                    />
                  </div>

                  {/* Full Name */}
                  <div>
                    <label htmlFor="enquiry-fullName" className="block text-sm font-semibold text-dark mb-1.5">
                      Full Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="enquiry-fullName"
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => handleChange("fullName", e.target.value)}
                      placeholder="Enter your full name"
                      className={inputClass("fullName")}
                      autoComplete="name"
                      maxLength={MAX_NAME_LENGTH}
                      aria-describedby={errors.fullName ? "enquiry-fullName-error" : undefined}
                      aria-invalid={!!errors.fullName}
                    />
                    {errors.fullName && (
                      <p id="enquiry-fullName-error" role="alert" className="text-xs text-red-500 mt-1 flex items-center gap-1">
                        <i className="bi bi-exclamation-circle" /> {errors.fullName}
                      </p>
                    )}
                  </div>

                  {/* Phone */}
                  <div>
                    <label htmlFor="enquiry-phone" className="block text-sm font-semibold text-dark mb-1.5">
                      Phone Number <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="enquiry-phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleChange("phone", e.target.value)}
                      placeholder="+91 98765 43210"
                      className={inputClass("phone")}
                      autoComplete="tel"
                      aria-describedby={errors.phone ? "enquiry-phone-error" : undefined}
                      aria-invalid={!!errors.phone}
                    />
                    {errors.phone && (
                      <p id="enquiry-phone-error" role="alert" className="text-xs text-red-500 mt-1 flex items-center gap-1">
                        <i className="bi bi-exclamation-circle" /> {errors.phone}
                      </p>
                    )}
                  </div>

                  {/* Email (Optional) */}
                  <div>
                    <label htmlFor="enquiry-email" className="block text-sm font-semibold text-dark mb-1.5">
                      Email Address <span className="text-text-muted font-normal">(optional)</span>
                    </label>
                    <input
                      id="enquiry-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      placeholder="your@email.com"
                      className={inputClass("email")}
                      autoComplete="email"
                      aria-describedby={errors.email ? "enquiry-email-error" : undefined}
                      aria-invalid={!!errors.email}
                    />
                    {errors.email && (
                      <p id="enquiry-email-error" role="alert" className="text-xs text-red-500 mt-1 flex items-center gap-1">
                        <i className="bi bi-exclamation-circle" /> {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Category */}
                  <div>
                    <label htmlFor="enquiry-category" className="block text-sm font-semibold text-dark mb-1.5">
                      Enquiry Category <span className="text-red-400">*</span>
                    </label>
                    <select
                      id="enquiry-category"
                      value={formData.category}
                      onChange={(e) => handleChange("category", e.target.value)}
                      className={inputClass("category")}
                      aria-describedby={errors.category ? "enquiry-category-error" : undefined}
                      aria-invalid={!!errors.category}
                    >
                      <option value="">Select a category</option>
                      {ENQUIRY_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    {errors.category && (
                      <p id="enquiry-category-error" role="alert" className="text-xs text-red-500 mt-1 flex items-center gap-1">
                        <i className="bi bi-exclamation-circle" /> {errors.category}
                      </p>
                    )}
                  </div>

                  {/* Message */}
                  <div>
                    <label htmlFor="enquiry-message" className="block text-sm font-semibold text-dark mb-1.5">
                      Message <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      id="enquiry-message"
                      rows={4}
                      value={formData.message}
                      onChange={(e) => handleChange("message", e.target.value)}
                      placeholder="Briefly describe your health goals or questions..."
                      className={`${inputClass("message")} resize-none`}
                      maxLength={MAX_MESSAGE_LENGTH}
                      aria-describedby={errors.message ? "enquiry-message-error" : undefined}
                      aria-invalid={!!errors.message}
                    />
                    <div className="flex justify-between items-center mt-1">
                      {errors.message ? (
                        <p id="enquiry-message-error" role="alert" className="text-xs text-red-500 flex items-center gap-1">
                          <i className="bi bi-exclamation-circle" /> {errors.message}
                        </p>
                      ) : <span />}
                      <span className="text-xs text-text-muted">
                        {formData.message.length}/{MAX_MESSAGE_LENGTH}
                      </span>
                    </div>
                  </div>

                  {/* Privacy Notice */}
                  <p className="text-xs text-text-muted leading-relaxed">
                    By submitting this form, you agree that your details will be used solely to respond to your enquiry.{" "}
                    <a href="/privacy-policy" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                      Privacy Policy
                    </a>
                  </p>

                  {/* Error Message */}
                  {status === "error" && errorMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600 flex items-start gap-2"
                      role="alert"
                    >
                      <i className="bi bi-exclamation-triangle mt-0.5" />
                      <div>
                        <span>{errorMessage}</span>
                        {showWhatsAppFallback && whatsappNumber && (
                          <button
                            type="button"
                            onClick={handleSendWhatsApp}
                            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white rounded-full bg-[#25D366] hover:bg-[#22c55e] transition-colors"
                          >
                            <i className="bi bi-whatsapp" />
                            Send via WhatsApp Instead
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {/* Submit Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={status === "submitting"}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white rounded-full gradient-primary shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {status === "submitting" ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-send" />
                          Send Enquiry
                        </>
                      )}
                    </button>

                    {whatsappNumber && (
                      <button
                        type="button"
                        onClick={handleSendWhatsApp}
                        disabled={status === "submitting"}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white rounded-full bg-[#25D366] shadow-lg shadow-[#25D366]/20 hover:shadow-xl hover:shadow-[#25D366]/30 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        <i className="bi bi-whatsapp" />
                        Send via WhatsApp
                      </button>
                    )}
                  </div>

                  {whatsappNumber && (
                    <p className="text-xs text-text-muted text-center">
                      <i className="bi bi-info-circle mr-1" />
                      WhatsApp will open a prefilled message. You must press Send in WhatsApp.
                    </p>
                  )}
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
