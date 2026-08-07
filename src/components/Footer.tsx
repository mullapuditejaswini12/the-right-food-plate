"use client";

import AnimatedSection from "./AnimatedSection";
import Link from "next/link";
import { config } from "@/lib/config";
import { useNavigation } from "@/hooks/useNavigation";
import { useBooking } from "@/components/Booking/BookingContext";

const quickLinks = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Conditions", href: "/#conditions" },
  { label: "Packages", href: "/#pricing" },
  { label: "Success Stories", href: "/#testimonials" },
  { label: "Blog", href: "/#blog" },
  { label: "Book Consultation", href: "/#book" },
  { label: "Contact", href: "/#contact" },
  { label: "FAQ", href: "/#faq" },
];

const serviceLinks = [
  { label: "Online Consultation", href: "/#service-online-consultation" },
  { label: "Personalized Diet Plans", href: "/#service-personalized-diet-plans" },
  { label: "Weight Management", href: "/#service-weight-management" },
  { label: "PCOS Nutrition", href: "/#condition-pcos" },
  { label: "Diabetes Nutrition", href: "/#condition-diabetes" },
  { label: "Pregnancy Nutrition", href: "/#condition-pregnancy-nutrition" },
];

const socialLinks = [
  { icon: "bi-instagram", href: config.social.instagram, label: "Instagram" },
  { icon: "bi-facebook", href: config.social.facebook, label: "Facebook" },
  { icon: "bi-linkedin", href: config.social.linkedin, label: "LinkedIn" },
  { icon: "bi-youtube", href: config.social.youtube, label: "YouTube" },
];

export default function Footer() {
  const { navigate } = useNavigation();
  const { setIsOpen } = useBooking();

  return (
    <footer className="relative bg-dark text-white overflow-hidden">
      {/* Decorative top border */}
      <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          
          {/* Column 1: Brand */}
          <AnimatedSection direction="up" className="lg:col-span-1">
            <div className="space-y-6">
              <Link 
                href="/#home" 
                className="flex items-center gap-3"
                onClick={(e) => { e.preventDefault(); navigate("/#home"); }}
              >
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white font-bold text-lg shadow-lg">
                  T
                </div>
                <div>
                  <span className="text-lg font-bold font-[var(--font-heading)]">
                    {config.business.dietitianName}
                  </span>
                  <span className="block text-xs text-white/50 tracking-wider uppercase mt-0.5">
                    {config.business.qualification}
                  </span>
                </div>
              </Link>
              <p className="text-white/50 text-sm leading-relaxed">
                Helping people achieve sustainable health through personalized, evidence-based nutrition.
              </p>
              <div className="flex items-center gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.icon}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-white/50 hover:bg-primary hover:text-white transition-all duration-300"
                    aria-label={social.label}
                  >
                    <i className={`bi ${social.icon}`} />
                  </a>
                ))}
              </div>
            </div>
          </AnimatedSection>

          {/* Column 2: Quick Links */}
          <AnimatedSection direction="up" delay={0.1}>
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-white/70 mb-6">
                Quick Links
              </h4>
              <ul className="space-y-3">
                {quickLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => { 
                        e.preventDefault(); 
                        if (link.label === "Book Consultation") {
                          setIsOpen(true);
                        } else {
                          navigate(link.href); 
                        }
                      }}
                      className="text-white/50 hover:text-primary text-sm transition-colors duration-300 flex items-center gap-2 group"
                    >
                      <i className="bi bi-chevron-right text-[10px] text-primary/50 group-hover:text-primary transition-colors" />
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </AnimatedSection>

          {/* Column 3: Popular Services */}
          <AnimatedSection direction="up" delay={0.2}>
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-white/70 mb-6">
                Popular Services
              </h4>
              <ul className="space-y-3">
                {serviceLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => { e.preventDefault(); navigate(link.href); }}
                      className="text-white/50 hover:text-primary text-sm transition-colors duration-300 flex items-center gap-2 group"
                    >
                      <i className="bi bi-chevron-right text-[10px] text-primary/50 group-hover:text-primary transition-colors" />
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </AnimatedSection>

          {/* Column 4: Contact */}
          <AnimatedSection direction="up" delay={0.3}>
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-white/70 mb-6">
                Contact
              </h4>
              <ul className="space-y-4">
                <li>
                  <a
                    href={`mailto:${config.business.businessEmail}`}
                    className="text-white/50 hover:text-primary text-sm transition-colors duration-300 flex items-start gap-3"
                  >
                    <i className="bi bi-envelope mt-0.5 text-primary/60" />
                    {config.business.businessEmail}
                  </a>
                </li>
                <li>
                  <a
                    href={`tel:${config.business.businessPhone}`}
                    className="text-white/50 hover:text-primary text-sm transition-colors duration-300 flex items-start gap-3"
                  >
                    <i className="bi bi-telephone mt-0.5 text-primary/60" />
                    {config.business.businessPhone}
                  </a>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${config.business.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/50 hover:text-[#25D366] text-sm transition-colors duration-300 flex items-start gap-3"
                  >
                    <i className="bi bi-whatsapp mt-0.5 text-[#25D366]/60" />
                    WhatsApp Business
                  </a>
                </li>
                <li className="flex items-start gap-3 text-white/50 text-sm mt-6">
                  <i className="bi bi-geo-alt mt-0.5 text-primary/60" />
                  <div>
                    <p className="text-white font-medium mb-1">{config.business.consultationMode}</p>
                    <p>{config.business.address}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3 text-white/50 text-sm mt-4">
                  <i className="bi bi-clock mt-0.5 text-primary/60" />
                  <div>
                    <p className="text-white font-medium mb-1">Consultation Hours</p>
                    <p>{config.business.consultationHours.weekdays}</p>
                    <p className="mb-2">{config.business.consultationHours.weekdaysTime}</p>
                  </div>
                </li>
              </ul>
            </div>
          </AnimatedSection>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 pt-8 border-t border-white/5">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-white/30 text-sm text-center md:text-left">
              © {new Date().getFullYear()} {config.business.dietitianName}. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-white/40 text-sm flex-wrap justify-center md:justify-end">
              <Link href="/privacy-policy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms-and-policies" className="hover:text-white transition-colors">
                Terms & Policies
              </Link>
              <Link href="/admin/login" className="hover:text-primary transition-colors ml-2 border-l border-white/10 pl-6 flex items-center gap-2">
                <i className="bi bi-lock-fill text-xs" />
                Admin Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
