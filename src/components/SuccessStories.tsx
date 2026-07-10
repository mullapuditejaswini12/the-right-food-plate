"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AnimatedSection from "./AnimatedSection";
import SectionHeading from "./SectionHeading";

const testimonials = [
  {
    name: "Priya Sharma",
    condition: "PCOS Management",
    rating: 5,
    review:
      "Dt. Tejaswini completely changed my relationship with food. My PCOS symptoms reduced dramatically in 3 months. Her personalized approach and constant WhatsApp support made all the difference.",
    initials: "PS",
    duration: "3 months",
    result: "PCOS symptoms reduced by 70%",
  },
  {
    name: "Rajesh Kumar",
    condition: "Diabetes Control",
    rating: 5,
    review:
      "My HbA1c dropped from 9.2 to 6.5 in just 4 months. The diet plan was practical, delicious, and easy to follow. I never felt like I was on a diet. Highly recommended!",
    initials: "RK",
    duration: "4 months",
    result: "HbA1c: 9.2 → 6.5",
  },
  {
    name: "Sneha Reddy",
    condition: "Weight Loss",
    rating: 5,
    review:
      "Lost 12 kgs in 5 months without any crash diets. The meal plans were realistic and suited my Telugu food preferences perfectly. The weekly follow-ups kept me motivated.",
    initials: "SR",
    duration: "5 months",
    result: "Lost 12 kgs sustainably",
  },
  {
    name: "Anita Patel",
    condition: "Pregnancy Nutrition",
    rating: 5,
    review:
      "Dt. Tejaswini guided me through my entire pregnancy with detailed nutrition plans for each trimester. My baby and I were healthy throughout. So grateful for her expert care.",
    initials: "AP",
    duration: "9 months",
    result: "Healthy pregnancy & delivery",
  },
  {
    name: "Mohammed Ali",
    condition: "Kidney Disease",
    rating: 5,
    review:
      "Managing kidney disease through diet seemed impossible until I met Dt. Tejaswini. She created a plan that was both kidney-friendly and enjoyable. My creatinine levels improved significantly.",
    initials: "MA",
    duration: "6 months",
    result: "Creatinine levels improved",
  },
];

export default function SuccessStories() {
  const [current, setCurrent] = useState(0);

  const next = () => setCurrent((prev) => (prev + 1) % testimonials.length);
  const prev = () =>
    setCurrent((prev) => (prev - 1 + testimonials.length) % testimonials.length);

  return (
    <section id="testimonials" className="section-padding relative overflow-hidden bg-secondary/30">
      <div className="absolute top-20 right-0 w-80 h-80 bg-accent/[0.03] rounded-full blur-[80px]" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <SectionHeading
          label="Success Stories"
          title="Real People, Real Results"
          subtitle="Hear from our clients who transformed their health through personalized nutrition."
        />

        {/* Main testimonial slider */}
        <div className="max-w-4xl mx-auto">
          <AnimatedSection>
            <div className="relative glass rounded-[var(--radius)] p-8 md:p-12">
              {/* Quote icon */}
              <div className="absolute top-6 right-8 text-primary/10">
                <i className="bi bi-quote text-7xl" />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={current}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                >
                  {/* Rating */}
                  <div className="flex items-center gap-1 mb-6">
                    {Array.from({ length: testimonials[current].rating }).map((_, i) => (
                      <i key={i} className="bi bi-star-fill text-accent text-lg" />
                    ))}
                    <span className="ml-2 text-sm font-semibold text-dark">
                      {testimonials[current].rating}.0
                    </span>
                  </div>

                  {/* Review */}
                  <p className="text-lg md:text-xl text-dark/80 leading-relaxed mb-8 relative z-10">
                    &ldquo;{testimonials[current].review}&rdquo;
                  </p>

                  {/* Result badge */}
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 text-primary text-sm font-medium mb-6 border border-primary/10">
                    <i className="bi bi-graph-up-arrow" />
                    {testimonials[current].result}
                  </div>

                  {/* Author */}
                  <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-white font-bold shadow-lg shadow-primary/20">
                        {testimonials[current].initials}
                      </div>
                      <div>
                        <p className="font-bold text-dark font-[var(--font-heading)]">
                          {testimonials[current].name}
                        </p>
                        <p className="text-sm text-text-muted">
                          {testimonials[current].condition} • {testimonials[current].duration}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <i className="bi bi-google text-lg" style={{ color: "#4285F4" }} />
                      <span className="text-xs text-text-muted font-medium">Verified Review</span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Navigation */}
              <div className="flex items-center justify-between mt-8">
                <div className="flex gap-2">
                  {testimonials.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrent(i)}
                      className={`w-2.5 h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                        i === current
                          ? "bg-primary w-8"
                          : "bg-primary/20 hover:bg-primary/40"
                      }`}
                      aria-label={`Go to testimonial ${i + 1}`}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={prev}
                    className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-text-light hover:text-primary hover:border-primary/30 transition-all cursor-pointer"
                    aria-label="Previous testimonial"
                  >
                    <i className="bi bi-arrow-left" />
                  </button>
                  <button
                    onClick={next}
                    className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-text-light hover:text-primary hover:border-primary/30 transition-all cursor-pointer"
                    aria-label="Next testimonial"
                  >
                    <i className="bi bi-arrow-right" />
                  </button>
                </div>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </div>
    </section>
  );
}
