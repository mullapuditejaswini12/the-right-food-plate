"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const policies = [
  {
    id: "privacy",
    title: "Privacy & Cookie Policy",
    content: (
      <div className="space-y-4 text-text-light leading-relaxed text-sm md:text-base">
        <h3 className="text-lg font-semibold text-dark">1. Data Collection</h3>
        <p>
          When you submit an enquiry through our website or contact us via WhatsApp, we may collect your name, phone number, email address (optional), and your enquiry message. We also collect basic website usage data through essential cookies to improve your browsing experience.
        </p>

        <h3 className="text-lg font-semibold text-dark mt-6">2. How We Use Your Information</h3>
        <p>
          Your personal information is used solely to respond to your enquiry and to discuss nutrition consultation options with you. We do not sell, rent, or trade your personal data to any third parties.
        </p>

        <h3 className="text-lg font-semibold text-dark mt-6">3. Cookie Policy</h3>
        <p>
          Our website uses only essential cookies necessary for the website to function correctly. We do not use advertising, marketing, or third-party tracking cookies.
        </p>

        <h3 className="text-lg font-semibold text-dark mt-6">4. Data Security</h3>
        <p>
          We implement appropriate security measures including HTTPS encryption, security headers, and server-side input validation to protect your information. However, no internet transmission is entirely secure, and we cannot guarantee absolute security.
        </p>
      </div>
    ),
  },
  {
    id: "terms",
    title: "Terms of Service",
    content: (
      <div className="space-y-4 text-text-light leading-relaxed text-sm md:text-base">
        <h3 className="text-lg font-semibold text-dark">1. Website Usage</h3>
        <p>
          By accessing and using this website, you accept and agree to be bound by these Terms of Service. These terms apply to all visitors who access our website and services.
        </p>

        <h3 className="text-lg font-semibold text-dark mt-6">2. Enquiries & Consultations</h3>
        <p>
          This website provides information about our nutrition services and allows you to submit enquiries. Consultations are arranged after an initial enquiry is received. You agree to provide accurate information when submitting an enquiry.
        </p>

        <h3 className="text-lg font-semibold text-dark mt-6">3. User Responsibilities</h3>
        <p>
          It is your responsibility to inform the dietitian of any pre-existing medical conditions, allergies, or medications. Our nutrition plans are advisory and require your active participation and adherence for optimal results.
        </p>

        <h3 className="text-lg font-semibold text-dark mt-6">4. Intellectual Property</h3>
        <p>
          All content, diet plans, recipes, and resources provided to you remain the intellectual property of the dietitian. They are for your personal use only and may not be distributed or sold.
        </p>

        <h3 className="text-lg font-semibold text-dark mt-6">5. Limitation of Liability</h3>
        <p>
          We shall not be held liable for any direct, indirect, or consequential damages resulting from the use or inability to use our services, or from your failure to disclose relevant medical information.
        </p>
      </div>
    ),
  },
  {
    id: "consultation",
    title: "Consultation Policy",
    content: (
      <div className="space-y-4 text-text-light leading-relaxed text-sm md:text-base">
        <h3 className="text-lg font-semibold text-dark">1. Consultation Fees</h3>
        <p>
          Consultation fees and package details are displayed on our website for informational purposes. Specific pricing and payment arrangements will be discussed when you enquire about a consultation.
        </p>

        <h3 className="text-lg font-semibold text-dark mt-6">2. Rescheduling</h3>
        <p>
          If you need to reschedule a confirmed consultation, please notify us at least 24 hours in advance via WhatsApp or phone. Rescheduling requests made within 24 hours of the consultation may not always be accommodated.
        </p>

        <h3 className="text-lg font-semibold text-dark mt-6">3. How to Enquire</h3>
        <p>
          You can reach us by submitting an enquiry through our website form or by messaging us directly on WhatsApp. We aim to respond to all enquiries within 24 hours during business hours.
        </p>
      </div>
    ),
  },
  {
    id: "disclaimer",
    title: "Medical Disclaimer",
    content: (
      <div className="space-y-4 text-text-light leading-relaxed text-sm md:text-base">
        <h3 className="text-lg font-semibold text-dark">1. Educational Information</h3>
        <p>
          The content on this website, including blogs, social media posts, and initial consultations, is intended for general educational purposes only. It is not intended to be a substitute for professional medical advice, diagnosis, or treatment.
        </p>

        <h3 className="text-lg font-semibold text-dark mt-6">2. Not Emergency Care</h3>
        <p>
          Our services do not constitute emergency medical care. If you are experiencing a medical emergency, please contact your local emergency services or visit the nearest hospital immediately.
        </p>

        <h3 className="text-lg font-semibold text-dark mt-6">3. Individual Medical Responsibility</h3>
        <p>
          Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition. Never disregard professional medical advice or delay in seeking it because of something you have read on this website.
        </p>

        <h3 className="text-lg font-semibold text-dark mt-6">4. Online Consultation Limitations</h3>
        <p>
          While online nutrition consultations provide personalized diet and lifestyle advice, they have inherent limitations compared to in-person physical examinations. Your primary care physician remains essential for your overall medical care.
        </p>
      </div>
    ),
  },
];

export default function TermsAndPoliciesPage() {
  const [activeAccordion, setActiveAccordion] = useState<string>("privacy");

  const toggleAccordion = (id: string) => {
    setActiveAccordion(activeAccordion === id ? "" : id);
  };

  return (
    <main className="min-h-screen bg-secondary/20">
      <Navbar />
      
      <div className="pt-32 pb-20 max-w-3xl mx-auto px-6 lg:px-8 min-h-[80vh]">
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold tracking-wide uppercase mb-4">
            Legal Center
          </span>
          <h1 className="text-3xl md:text-4xl font-bold font-[var(--font-heading)] text-dark mb-4">
            Terms & Policies
          </h1>
          <p className="text-text-light max-w-xl mx-auto text-sm md:text-base">
            Please review our policies regarding privacy, terms of service, and consultation guidelines.
          </p>
        </div>

        <div className="space-y-4">
          {policies.map((policy) => (
            <div 
              key={policy.id}
              className={`glass rounded-2xl overflow-hidden border transition-colors duration-300 ${
                activeAccordion === policy.id ? 'border-primary/30 shadow-md shadow-primary/5 bg-white' : 'border-white hover:border-primary/20 bg-white/50'
              }`}
            >
              <button
                onClick={() => toggleAccordion(policy.id)}
                className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-primary/20 rounded-2xl"
                aria-expanded={activeAccordion === policy.id}
                aria-controls={`content-${policy.id}`}
              >
                <h2 className={`text-base md:text-lg font-bold font-[var(--font-heading)] transition-colors duration-300 ${
                  activeAccordion === policy.id ? 'text-primary' : 'text-dark'
                }`}>
                  {policy.title}
                </h2>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform duration-300 shrink-0 ml-4 ${
                  activeAccordion === policy.id ? 'bg-primary text-white rotate-180' : 'bg-gray-50 text-text-muted hover:bg-gray-100'
                }`}>
                  <i className="bi bi-chevron-down text-sm" />
                </div>
              </button>

              <AnimatePresence>
                {activeAccordion === policy.id && (
                  <motion.div
                    id={`content-${policy.id}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-6 pt-2 border-t border-gray-50/50">
                      {policy.content}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
      
      <Footer />
    </main>
  );
}
