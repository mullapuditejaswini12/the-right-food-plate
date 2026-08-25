"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { config } from "@/lib/config";
import { useNavigation } from "@/hooks/useNavigation";
import Link from "next/link";
import { useBooking } from "@/components/Booking/BookingContext";

const navLinks = [
  { href: "/#home", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/#services", label: "Services" },
  { href: "/#conditions", label: "Conditions" },
  { href: "/#testimonials", label: "Success Stories" },
  { href: "/#blog", label: "Blog" },
  { href: "/#contact", label: "Contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { navigate } = useNavigation();
  const { setIsOpen } = useBooking();

  const rawNumber = config.business.whatsappNumber;
  const whatsappNumber = rawNumber ? rawNumber.replace(/\D/g, '') : '';
  const prefilledMessage = encodeURIComponent("Hello, I would like to know more about your nutrition consultation services.");
  const whatsappHref = whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${prefilledMessage}` : '#';

  const handleWhatsAppClick = (e: React.MouseEvent) => {
    if (!whatsappNumber) {
      e.preventDefault();
      console.warn("[WhatsApp] Contact number is missing or invalid in configuration.");
    }
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [mobileOpen]);

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.25, 0.4, 0.25, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-white/80 backdrop-blur-xl shadow-[0_2px_30px_rgba(16,53,36,0.06)] border-b border-primary/5"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link 
              href="/#home" 
              className="flex items-center gap-3 group"
              onClick={(e) => { e.preventDefault(); navigate("/#home"); }}
            >
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-shadow">
                T
              </div>
              <div className="hidden sm:block">
                <span className="text-lg font-bold text-dark font-[var(--font-heading)] tracking-tight">
                  Dt. Tejaswini
                </span>
                <span className="block text-[11px] text-text-muted tracking-wider uppercase -mt-0.5">
                  Clinical Dietitian
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => { e.preventDefault(); navigate(link.href); }}
                  className="px-4 py-2 text-sm font-medium text-text-light hover:text-primary rounded-full hover:bg-primary/5 transition-all duration-300"
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Desktop CTA */}
            <div className="hidden lg:flex items-center gap-3">
              <a
                href={whatsappHref}
                target={whatsappNumber ? "_blank" : undefined}
                rel="noopener noreferrer"
                onClick={handleWhatsAppClick}
                className={`p-2.5 rounded-full text-[#25D366] transition-all duration-300 ${
                  whatsappNumber ? 'hover:bg-[#25D366]/10 cursor-pointer' : 'opacity-50 cursor-not-allowed grayscale'
                }`}
                aria-label="Chat with us on WhatsApp"
                title="Chat with us on WhatsApp"
              >
                <i className="bi bi-whatsapp text-xl" />
              </a>
              <button
                onClick={(e) => { e.preventDefault(); setIsOpen(true); }}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white rounded-full gradient-primary shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300"
              >
                <i className="bi bi-calendar-check" />
                Book Consultation
              </button>
            </div>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden relative w-10 h-10 flex items-center justify-center rounded-xl hover:bg-primary/5 transition-colors"
              aria-label="Toggle menu"
            >
              <div className="w-5 flex flex-col gap-1.5">
                <motion.span
                  animate={mobileOpen ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }}
                  className="block h-0.5 bg-dark rounded-full origin-center transition-colors"
                />
                <motion.span
                  animate={mobileOpen ? { opacity: 0, x: -10 } : { opacity: 1, x: 0 }}
                  className="block h-0.5 bg-dark rounded-full"
                />
                <motion.span
                  animate={mobileOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
                  className="block h-0.5 bg-dark rounded-full origin-center"
                />
              </div>
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <div
              className="absolute inset-0 bg-dark/20 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-white shadow-2xl"
            >
              <div className="pt-24 px-6 pb-8 flex flex-col h-full">
                <div className="flex flex-col gap-1 flex-1">
                  {navLinks.map((link, i) => (
                    <motion.a
                      key={link.href}
                      href={link.href}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + i * 0.05 }}
                      onClick={(e) => { e.preventDefault(); setMobileOpen(false); navigate(link.href); }}
                      className="px-4 py-3 text-base font-medium text-text-light hover:text-primary hover:bg-primary/5 rounded-2xl transition-all"
                    >
                      {link.label}
                    </motion.a>
                  ))}
                </div>
                <div className="space-y-3 pt-6 border-t border-gray-100">
                  <a
                    href={whatsappHref}
                    target={whatsappNumber ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className={`flex items-center justify-center gap-2 w-full px-6 py-3 text-white font-semibold rounded-full bg-[#25D366] shadow-lg ${
                      whatsappNumber ? 'cursor-pointer' : 'opacity-50 cursor-not-allowed grayscale'
                    }`}
                    onClick={(e) => {
                      if (!whatsappNumber) {
                        e.preventDefault();
                        console.warn("[WhatsApp] Contact number is missing or invalid in configuration.");
                      } else {
                        setMobileOpen(false);
                      }
                    }}
                    aria-label="Chat with us on WhatsApp"
                    title="Chat with us on WhatsApp"
                  >
                    <i className="bi bi-whatsapp" />
                    WhatsApp
                  </a>
                  <button
                    className="flex items-center justify-center gap-2 w-full px-6 py-3 text-white font-semibold rounded-full gradient-primary shadow-lg"
                    onClick={(e) => { e.preventDefault(); setMobileOpen(false); setIsOpen(true); }}
                  >
                    <i className="bi bi-calendar-check" />
                    Book Consultation
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
