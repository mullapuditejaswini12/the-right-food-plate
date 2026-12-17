"use client";

import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import AnimatedSection from "./AnimatedSection";
import MagneticButton from "./MagneticButton";
import GlassCard from "./GlassCard";
import { config } from "@/lib/config";

// --- Data ---
const features = [
  {
    icon: "bi-heart-pulse",
    title: "Evidence-Based Care",
    description:
      "Every nutrition recommendation is backed by clinical science and personalized to your needs.",
  },
  {
    icon: "bi-person-check",
    title: "Personalized Plans",
    description:
      "Customized meal plans designed around your lifestyle, food preferences and health goals.",
  },
  {
    icon: "bi-chat-heart",
    title: "Continuous Support",
    description:
      "Ongoing guidance and WhatsApp follow-ups to help you stay motivated throughout your journey.",
  },
];

const expertiseList = [
  "Diabetes Nutrition",
  "Kidney Nutrition",
  "Cardiac Nutrition",
  "Weight Management",
  "PCOS",
  "Pregnancy Nutrition",
  "Digestive Disorders",
  "Cancer Nutrition",
  "Lifestyle Disorders",
];

const stats = [
  { label: "Online Consults", value: 100, suffix: "%" },
  { label: "Nutrition Therapy", value: 100, suffix: "%" },
  { label: "Conditions Covered", value: 50, suffix: "+" },
  { label: "Patients Counselled", value: 2000, suffix: "+" },
];

// --- Sub-components ---
function AnimatedCounter({
  target,
  suffix,
  inView,
}: {
  target: number;
  suffix: string;
  inView: boolean;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 2000;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target]);

  return (
    <span>
      {count}
      {suffix}
    </span>
  );
}

export default function About() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rawNumber = config.business.whatsappNumber;
  const whatsappNumber = rawNumber ? rawNumber.replace(/\D/g, '') : '';
  const prefilledMessage = encodeURIComponent("Hi, I would like to enquire about your nutrition consultation services.");
  const whatsappHref = whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${prefilledMessage}` : '#';
  const statsRef = useRef<HTMLDivElement>(null);
  const isStatsInView = useInView(statsRef, { once: true, margin: "-100px" });



  return (
    <section
      id="about"
      ref={containerRef}
      className="py-24 md:py-32 relative overflow-hidden bg-white"
    >
      {/* Background soft organic shapes */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/[0.02] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-40 left-0 w-[600px] h-[600px] bg-accent/[0.02] rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* ================= SPLIT LAYOUT ================= */}
        <div className="grid lg:grid-cols-2 gap-20 lg:gap-24 items-center mb-32 md:mb-40">
          
          {/* LEFT SIDE: Professional Portrait & Floating Elements */}
          <AnimatedSection direction="none" blur className="relative">
            <div className="relative w-full max-w-md mx-auto lg:mx-0">
              
              {/* Organic blobs and soft gradients behind image */}
              <motion.div
                animate={{ rotate: 360, scale: [1, 1.05, 1] }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                className="absolute -inset-10 bg-gradient-to-br from-primary/10 via-accent/10 to-primary/5 rounded-[40%_60%_70%_30%/40%_50%_60%_50%] blur-3xl z-0"
              />
              
              {/* Background Glass Plate */}
              <div className="absolute -inset-4 glass rounded-[32px] z-10 -rotate-3 transition-transform duration-700 hover:rotate-0" />

              {/* Main Image Container */}
              <div className="relative z-20 rounded-[32px] overflow-hidden shadow-[0_20px_50px_rgba(16,53,36,0.1)] hover:-translate-y-2 transition-transform duration-500 bg-gray-100">
                {/* Using the available professional image */}
                <Image
                  src="/imgs/tejaswini-portrait.jpg"
                  alt="Dietitian M. Tejaswini"
                  width={600}
                  height={800}
                  className="w-full h-[400px] md:h-[500px] lg:h-[600px] object-cover object-top scale-105 hover:scale-100 transition-transform duration-1000"
                  priority
                />
              </div>

              {/* Decorative floating UI elements (Leaves, Circles) */}
              <motion.div
                className="absolute -top-8 -right-8 text-primary/30 text-5xl z-10"
                animate={{ rotate: 360, y: [0, -10, 0] }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
              >
                <i className="bi bi-flower1" />
              </motion.div>
              
              {/* Small leaf particles */}
              <motion.div
                className="absolute top-1/3 -left-6 text-primary/40 text-2xl z-10"
                animate={{ y: [0, 20, 0], rotate: [-15, 15, -15], opacity: [0.4, 0.8, 0.4] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              >
                <i className="bi bi-suit-spade" />
              </motion.div>

              {/* Light blurred circle */}
              <motion.div
                className="absolute bottom-20 -right-10 w-24 h-24 bg-accent/20 rounded-full blur-xl z-10"
                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* Floating Trust Badges (Positioned far outside to not cover face) */}
              <motion.div
                className="absolute top-12 -left-20 md:-left-32 z-40 hidden sm:flex"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <div className="glass px-5 py-2.5 rounded-full flex items-center gap-2.5 text-sm font-semibold text-dark shadow-xl">
                  <i className="bi bi-check-circle-fill text-primary text-base" /> Clinical Dietitian
                </div>
              </motion.div>

              <motion.div
                className="absolute top-1/2 -right-16 md:-right-24 z-40 hidden sm:flex"
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              >
                <div className="glass px-5 py-2.5 rounded-full flex items-center gap-2.5 text-sm font-semibold text-dark shadow-xl">
                  <i className="bi bi-check-circle-fill text-primary text-base" /> Medical Nutrition Therapist
                </div>
              </motion.div>

              <motion.div
                className="absolute bottom-24 -left-16 md:-left-28 z-40 hidden sm:flex"
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              >
                <div className="glass px-5 py-2.5 rounded-full flex items-center gap-2.5 text-sm font-semibold text-dark shadow-xl">
                  <i className="bi bi-check-circle-fill text-primary text-base" /> Evidence-Based Nutrition
                </div>
              </motion.div>

              <motion.div
                className="absolute -bottom-6 right-0 md:-right-12 z-40 hidden sm:flex"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
              >
                <div className="glass px-5 py-2.5 rounded-full flex items-center gap-2.5 text-sm font-semibold text-dark shadow-xl">
                  <i className="bi bi-check-circle-fill text-primary text-base" /> Personalized Care
                </div>
              </motion.div>

            </div>
          </AnimatedSection>

          {/* RIGHT SIDE: Copy & Story */}
          <div className="space-y-8">
            <AnimatedSection>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 text-primary text-xs font-bold tracking-widest uppercase border border-primary/10">
                <i className="bi bi-person-hearts" />
                About The Dietitian
              </span>
            </AnimatedSection>

            <AnimatedSection delay={0.1} blur>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-[1.1] tracking-tight font-[var(--font-heading)] text-dark">
                Where Science Meets <br className="hidden lg:block" />
                <span className="gradient-text">Personalized Nutrition</span>
              </h2>
            </AnimatedSection>

            <AnimatedSection delay={0.2}>
              <div className="space-y-5 text-text-light text-lg leading-relaxed">
                <p>
                  I believe that nutrition should be practical, sustainable, and entirely evidence-based. There is no one-size-fits-all when it comes to health, which is why true healing begins with a customized approach.
                </p>
                <p>
                  Specializing in personalized nutrition plans and Medical Nutrition Therapy, I am dedicated to helping individuals manage chronic health conditions, overcome dietary challenges, and build healthier lifestyles that last.
                </p>
              </div>
            </AnimatedSection>

            {/* Expertise List (Inline highlight as requested) */}
            <AnimatedSection delay={0.3}>
              <div className="pt-2">
                <h3 className="text-sm font-bold text-dark uppercase tracking-widest mb-4">Clinical Expertise</h3>
                <div className="flex flex-wrap gap-2.5">
                  {expertiseList.map((item) => (
                    <span 
                      key={item} 
                      className="px-4 py-2 rounded-full bg-secondary text-dark text-sm font-medium border border-primary/10 hover:border-primary/30 transition-colors"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>

        {/* ================= THREE FEATURE CARDS ================= */}
        <div className="grid md:grid-cols-3 gap-8 mb-32 md:mb-40">
          {features.map((feature, i) => (
            <AnimatedSection key={feature.title} delay={i * 0.1}>
              <GlassCard padding="p-10" glow className="h-full group hover:-translate-y-2 transition-all duration-500">
                <div className="w-16 h-16 rounded-[20px] bg-primary/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 group-hover:bg-primary">
                  <i className={`bi ${feature.icon} text-3xl text-primary group-hover:text-white transition-colors duration-500`} />
                </div>
                <h3 className="text-2xl font-bold text-dark mb-4 font-[var(--font-heading)]">
                  {feature.title}
                </h3>
                <p className="text-text-light leading-relaxed text-lg">
                  {feature.description}
                </p>
              </GlassCard>
            </AnimatedSection>
          ))}
        </div>

        {/* ================= ANIMATED STATISTICS ================= */}
        <div ref={statsRef} className="mb-32 md:mb-40">
          <div className="glass rounded-[32px] p-12 md:p-16 relative overflow-hidden">
            {/* Subtle internal gradient */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-accent/5" />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 relative z-10">
              {stats.map((stat, i) => (
                <AnimatedSection key={stat.label} delay={i * 0.1}>
                  <div className="text-center group">
                    <div className="text-5xl md:text-6xl font-extrabold gradient-text font-[var(--font-heading)] mb-4 group-hover:scale-110 transition-transform duration-500 inline-block">
                      <AnimatedCounter
                        target={stat.value}
                        suffix={stat.suffix}
                        inView={isStatsInView}
                      />
                    </div>
                    <div className="h-1 w-12 bg-primary/20 mx-auto rounded-full mb-4 group-hover:w-24 group-hover:bg-primary transition-all duration-500" />
                    <p className="text-sm md:text-base font-bold text-dark/70 uppercase tracking-widest">
                      {stat.label}
                    </p>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </div>

        {/* ================= BOTTOM CTA ================= */}
        <AnimatedSection blur>
          <div className="relative overflow-hidden rounded-[32px] p-12 md:p-20 text-center shadow-2xl">
            {/* Dynamic premium background */}
            <div className="absolute inset-0 bg-dark z-0" />
            <div className="absolute inset-0 bg-gradient-to-br from-primary/60 via-dark to-accent/30 z-0 opacity-80" />
            <motion.div 
              animate={{ backgroundPosition: ["0% 0%", "100% 100%"] }}
              transition={{ duration: 25, repeat: Infinity, repeatType: "reverse" }}
              className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 z-0" 
            />
            
            <div className="relative z-10 max-w-4xl mx-auto">
              <h2 
                className="text-4xl md:text-5xl lg:text-6xl font-bold mb-12 font-[var(--font-heading)] tracking-tight leading-tight"
                style={{ color: "#ffffff" }}
              >
                Start Your Journey Towards Better Health
              </h2>
              
              <div className="flex flex-wrap justify-center gap-5">
                <MagneticButton
                  href="/#contact"
                  openEnquiryModal={true}
                  variant="primary"
                  size="lg"
                  icon="send"
                  className="bg-white text-primary hover:bg-gray-50 shadow-white/20"
                >
                  Send an Enquiry
                </MagneticButton>
                
                <MagneticButton
                  href={whatsappHref}
                  variant="whatsapp"
                  size="lg"
                  icon="whatsapp"
                  disabled={!whatsappNumber}
                  ariaLabel="Chat with us on WhatsApp"
                  title="Chat with us on WhatsApp"
                >
                  WhatsApp Now
                </MagneticButton>
              </div>
            </div>
          </div>
        </AnimatedSection>

      </div>
    </section>
  );
}
