"use client";

import { motion } from "framer-motion";
import AnimatedSection from "./AnimatedSection";
import SectionHeading from "./SectionHeading";

const features = [
  {
    icon: "bi-heart-pulse",
    title: "Evidence Based",
    description:
      "Every recommendation is rooted in the latest nutritional science and clinical research.",
    gradient: "from-rose-50 to-pink-50",
    iconBg: "bg-rose-50",
    iconColor: "text-rose-500",
  },
  {
    icon: "bi-person-check",
    title: "Personalized Plans",
    description:
      "Custom nutrition strategies designed around your unique body, lifestyle, and health goals.",
    gradient: "from-blue-50 to-indigo-50",
    iconBg: "bg-blue-50",
    iconColor: "text-blue-500",
  },
  {
    icon: "bi-chat-dots",
    title: "WhatsApp Follow-up",
    description:
      "Continuous support via WhatsApp for queries, progress tracking, and plan adjustments.",
    gradient: "from-emerald-50 to-green-50",
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-500",
  },
  {
    icon: "bi-house-heart",
    title: "Online Consultation",
    description:
      "Convenient virtual consultations from the comfort of your home, anytime, anywhere.",
    gradient: "from-amber-50 to-yellow-50",
    iconBg: "bg-amber-50",
    iconColor: "text-amber-500",
  },
  {
    icon: "bi-clipboard2-pulse",
    title: "Disease Specific Plans",
    description:
      "Specialized nutrition therapy for diabetes, PCOS, thyroid, kidney, heart, and liver conditions.",
    gradient: "from-purple-50 to-violet-50",
    iconBg: "bg-purple-50",
    iconColor: "text-purple-500",
  },
  {
    icon: "bi-award",
    title: "Professional Guidance",
    description:
      "Expert clinical dietitian guidance with ongoing monitoring and evidence-based adjustments.",
    gradient: "from-cyan-50 to-teal-50",
    iconBg: "bg-cyan-50",
    iconColor: "text-cyan-500",
  },
];

export default function WhyChooseMe() {
  return (
    <section className="section-padding relative overflow-hidden bg-secondary/50">
      {/* Subtle background */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/[0.02] rounded-full blur-[100px]" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-accent/[0.03] rounded-full blur-[80px]" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative">
        <SectionHeading
          label="Why Choose Me"
          title="Your Health Deserves the Best"
          subtitle="What makes my approach to nutrition unique and effective for long-term wellness."
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <AnimatedSection key={feature.title} delay={i * 0.08}>
              <motion.div
                whileHover={{ y: -8, transition: { duration: 0.3 } }}
                className="group relative glass rounded-[var(--radius)] p-8 hover-glow transition-all duration-500 h-full"
              >
                {/* Hover gradient overlay */}
                <div
                  className={`absolute inset-0 rounded-[var(--radius)] bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                />

                <div className="relative z-10">
                  <div
                    className={`w-14 h-14 rounded-2xl ${feature.iconBg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}
                  >
                    <i
                      className={`bi ${feature.icon} text-2xl ${feature.iconColor}`}
                    />
                  </div>

                  <h3 className="text-xl font-bold text-dark mb-3 font-[var(--font-heading)]">
                    {feature.title}
                  </h3>

                  <p className="text-text-light leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                {/* Border glow on hover */}
                <div className="absolute inset-0 rounded-[var(--radius)] border border-transparent group-hover:border-primary/10 transition-all duration-500" />
              </motion.div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
}
