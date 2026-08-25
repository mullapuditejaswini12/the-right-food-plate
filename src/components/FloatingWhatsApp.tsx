"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { config } from "@/lib/config";

export default function FloatingWhatsApp() {
  const [showTooltip, setShowTooltip] = useState(false);

  const rawNumber = config.business.whatsappNumber;
  const whatsappNumber = rawNumber ? rawNumber.replace(/\D/g, '') : '';
  const prefilledMessage = encodeURIComponent("Hi Dr. Tejaswini, I would like to enquire about booking a nutrition consultation.");
  const href = whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${prefilledMessage}` : '#';

  const handleClick = (e: React.MouseEvent) => {
    if (!whatsappNumber) {
      e.preventDefault();
      console.warn("[WhatsApp] Contact number is missing or invalid in configuration.");
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            className="absolute bottom-full right-0 mb-3 px-4 py-2 bg-dark text-white text-sm font-medium rounded-xl whitespace-nowrap shadow-xl"
          >
            Chat with us on WhatsApp
            <div className="absolute -bottom-1.5 right-6 w-3 h-3 bg-dark rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.a
        href={href}
        target={whatsappNumber ? "_blank" : undefined}
        rel="noopener noreferrer"
        onClick={handleClick}
        className={`relative flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] text-white shadow-xl shadow-[#25D366]/30 transition-shadow ${
          whatsappNumber ? 'hover:shadow-2xl hover:shadow-[#25D366]/40 cursor-pointer' : 'opacity-50 cursor-not-allowed grayscale'
        }`}
        whileHover={whatsappNumber ? { scale: 1.1 } : {}}
        whileTap={whatsappNumber ? { scale: 0.95 } : {}}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        aria-label="Chat with us on WhatsApp"
        title="Chat with us on WhatsApp"
      >
        <i className="bi bi-whatsapp text-2xl" />
        {/* Pulse ring */}
        <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-20" />
      </motion.a>
    </div>
  );
}
