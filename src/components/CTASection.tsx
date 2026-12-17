"use client";

import AnimatedSection from "./AnimatedSection";
import MagneticButton from "./MagneticButton";
import { config } from "@/lib/config";

export default function CTASection() {
  const rawNumber = config.business.whatsappNumber;
  const whatsappNumber = rawNumber ? rawNumber.replace(/\D/g, '') : '';
  const prefilledMessage = encodeURIComponent("Hi, I would like to enquire about your nutrition consultation services.");
  const whatsappHref = whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${prefilledMessage}` : '#';

  return (
    <section id="contact" className="relative py-32 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-dark via-[#0d2b1b] to-dark" />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-accent/10 rounded-full blur-[100px]" />

      {/* Decorative circles */}
      <div className="absolute top-20 right-20 w-3 h-3 rounded-full bg-primary/30 animate-float" />
      <div className="absolute bottom-20 left-20 w-2 h-2 rounded-full bg-accent/30 animate-float-slow" />
      <div className="absolute top-1/2 left-10 w-64 h-64 rounded-full border border-white/5" />
      <div className="absolute top-1/3 right-10 w-48 h-48 rounded-full border border-white/5" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 lg:px-8 text-center">
        <AnimatedSection>
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-white/70 text-sm font-medium border border-white/10 mb-8">
            <i className="bi bi-heart-pulse" />
            Start Your Journey
          </span>
        </AnimatedSection>

        <AnimatedSection delay={0.1} blur>
          <h2 
            className="text-3xl sm:text-4xl md:text-5xl lg:text-[60px] font-bold leading-[1.1] tracking-tight mb-6 font-[var(--font-heading)]"
            style={{ color: "#ffffff" }}
          >
            Ready to Begin Your
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-light to-accent">
              Health Journey?
            </span>
          </h2>
        </AnimatedSection>

        <AnimatedSection delay={0.2}>
          <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed">
            Take the first step toward a healthier you. Send us an enquiry
            and start your personalized nutrition journey today.
          </p>
        </AnimatedSection>

        <AnimatedSection delay={0.3}>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <MagneticButton
              href="/#contact"
              openEnquiryModal={true}
              variant="primary"
              size="lg"
              icon="send"
            >
              Send an Enquiry
            </MagneticButton>

            <MagneticButton
              href={whatsappHref}
              variant="whatsapp"
              size="lg"
              icon="whatsapp"
              disabled={!whatsappNumber}
            >
              WhatsApp Us
            </MagneticButton>
          </div>
        </AnimatedSection>

        {/* Trust badges */}
        <AnimatedSection delay={0.4}>
          <div className="flex flex-wrap items-center justify-center gap-6 mt-12 text-white/40 text-sm">
            <span className="flex items-center gap-2">
              <i className="bi bi-shield-check" />
              Evidence Based
            </span>
            <span className="flex items-center gap-2">
              <i className="bi bi-patch-check" />
              Certified Dietitian
            </span>
            <span className="flex items-center gap-2">
              <i className="bi bi-lock" />
              100% Confidential
            </span>
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}
