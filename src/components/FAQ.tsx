"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AnimatedSection from "./AnimatedSection";
import SectionHeading from "./SectionHeading";

const faqs = [
  {
    question: "How does an online nutrition consultation work?",
    answer:
      "Our online consultations are conducted via video call at a time convenient for you. During the session, I'll assess your health history, current diet, lifestyle, and goals. Based on this comprehensive evaluation, I'll create a personalized nutrition plan delivered to you within 24-48 hours.",
  },
  {
    question: "How long does it take to see results?",
    answer:
      "Most clients start noticing improvements within 2-3 weeks. Significant changes in weight, blood sugar levels, or other health markers typically appear within 4-8 weeks. Results vary based on the condition, adherence to the plan, and individual metabolism.",
  },
  {
    question: "Do you provide diet plans for specific medical conditions?",
    answer:
      "Yes! I specialize in medical nutrition therapy for conditions like diabetes, PCOS, thyroid disorders, kidney disease, liver disorders, heart disease, and many more. Each plan is customized based on your specific condition, medications, and health goals.",
  },
  {
    question: "What does the WhatsApp follow-up include?",
    answer:
      "WhatsApp follow-up includes daily meal guidance, quick responses to food-related queries, progress tracking, recipe suggestions, motivation, and plan adjustments. You can share your meals for feedback and get real-time support whenever you need it.",
  },
  {
    question: "Can I continue eating my regional/cultural foods?",
    answer:
      "Absolutely! I believe in creating nutrition plans that respect and incorporate your cultural food preferences. Whether it's South Indian, North Indian, or any regional cuisine, your diet plan will include familiar foods modified to meet your health goals.",
  },
  {
    question: "Is the consultation suitable for the entire family?",
    answer:
      "Yes! I offer family nutrition plans that cater to different age groups and health needs within the same household. From children to seniors, I can create balanced meal plans that work for everyone.",
  },
  {
    question: "How much does a consultation cost?",
    answer:
      "Consultation fees vary based on the type of plan and duration of follow-up support. Please reach out via WhatsApp or the contact form for current pricing details. I offer packages for individual consultations and long-term nutrition programs.",
  },
  {
    question: "Do I need to take supplements?",
    answer:
      "My approach prioritizes nutrition from whole foods first. Supplements are recommended only when there's a confirmed deficiency or when specific health conditions require them. Any supplement recommendation is based on your blood reports and individual assessment.",
  },
];

export default function FAQ() {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="section-padding relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-6 lg:px-8">
        <SectionHeading
          label="FAQs"
          title="Frequently Asked Questions"
          subtitle="Find answers to common questions about nutrition consultations and our services."
        />

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <AnimatedSection key={i} delay={i * 0.05}>
              <div className="glass rounded-2xl overflow-hidden transition-all duration-300">
                <button
                  onClick={() => setActiveIndex(activeIndex === i ? null : i)}
                  className="w-full flex items-center justify-between p-6 text-left cursor-pointer group"
                  aria-expanded={activeIndex === i}
                >
                  <span className="text-base md:text-lg font-semibold text-dark pr-8 font-[var(--font-heading)] group-hover:text-primary transition-colors">
                    {faq.question}
                  </span>
                  <motion.div
                    animate={{ rotate: activeIndex === i ? 45 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="w-8 h-8 rounded-full bg-primary/5 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/10 transition-colors"
                  >
                    <i className="bi bi-plus-lg text-primary" />
                  </motion.div>
                </button>

                <AnimatePresence>
                  {activeIndex === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6">
                        <div className="h-px bg-gray-100 mb-4" />
                        <p className="text-text-light leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
}
