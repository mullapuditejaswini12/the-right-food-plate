"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import AnimatedSection from "./AnimatedSection";
import SectionHeading from "./SectionHeading";

const steps = [
  {
    step: "01",
    icon: "bi-calendar-plus",
    title: "Book Consultation",
    description: "Start by initiating your online booking process securely.",
  },
  {
    step: "02",
    icon: "bi-clipboard2-data",
    title: "Health Assessment",
    description: "Complete a detailed intake form mapping your health profile.",
  },
  {
    step: "03",
    icon: "bi-clock-history",
    title: "Select Date & Time",
    description: "Choose a convenient time slot from real-time availability.",
  },
  {
    step: "04",
    icon: "bi-camera-video",
    title: "Secure Google Meet",
    description: "Attend a comprehensive 1-on-1 virtual consultation.",
  },
  {
    step: "05",
    icon: "bi-journal-medical",
    title: "Personalized Diet Plan",
    description: "Receive your custom nutrition protocol digitally.",
  },
  {
    step: "06",
    icon: "bi-chat-dots",
    title: "Follow-up Support",
    description: "Ongoing guidance via WhatsApp for sustained success.",
  },
];

export default function HowItWorks() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.8", "end 0.5"],
  });

  const lineWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section className="section-padding relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <SectionHeading
          label="How It Works"
          title="Your Journey to Better Health"
          subtitle="Five simple steps to transform your health through personalized nutrition."
        />

        <div ref={containerRef} className="relative">
          {/* Desktop: Horizontal timeline */}
          <div className="hidden lg:block">
            {/* Progress line */}
            <div className="relative h-1 bg-gray-100 rounded-full mb-16 mx-12">
              <motion.div
                style={{ width: lineWidth }}
                className="absolute top-0 left-0 h-full gradient-primary rounded-full"
              />
              {/* Dots */}
              {steps.map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-primary shadow-lg shadow-primary/20"
                  style={{ left: `${(i / (steps.length - 1)) * 100}%` }}
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15, type: "spring" }}
                />
              ))}
            </div>

            <div className="grid grid-cols-6 gap-6">
              {steps.map((step, i) => (
                <AnimatedSection key={step.title} delay={i * 0.12}>
                  <div className="text-center group">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/5 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                      <i className={`bi ${step.icon} text-2xl text-primary group-hover:text-white transition-colors`} />
                    </div>
                    <span className="text-xs font-bold text-primary/50 tracking-widest uppercase">
                      Step {step.step}
                    </span>
                    <h3 className="text-lg font-bold text-dark mt-2 mb-2 font-[var(--font-heading)]">
                      {step.title}
                    </h3>
                    <p className="text-sm text-text-muted leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>

          {/* Mobile: Vertical timeline */}
          <div className="lg:hidden space-y-8">
            {steps.map((step, i) => (
              <AnimatedSection key={step.title} delay={i * 0.1} direction="left">
                <div className="flex gap-5">
                  {/* Line and dot */}
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center text-white shadow-lg shadow-primary/20 flex-shrink-0">
                      <i className={`bi ${step.icon} text-xl`} />
                    </div>
                    {i < steps.length - 1 && (
                      <div className="w-0.5 h-full bg-primary/10 mt-3" />
                    )}
                  </div>
                  {/* Content */}
                  <div className="pb-8">
                    <span className="text-xs font-bold text-primary/50 tracking-widest uppercase">
                      Step {step.step}
                    </span>
                    <h3 className="text-lg font-bold text-dark mt-1 mb-1.5 font-[var(--font-heading)]">
                      {step.title}
                    </h3>
                    <p className="text-sm text-text-muted leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
