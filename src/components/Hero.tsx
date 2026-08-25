"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import MagneticButton from "./MagneticButton";
import { config } from "@/lib/config";

export default function Hero() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rawNumber = config.business.whatsappNumber;
  const whatsappNumber = rawNumber ? rawNumber.replace(/\D/g, '') : '';
  const prefilledMessage = encodeURIComponent("Hi Dr. Tejaswini, I would like to enquire about booking a nutrition consultation.");
  const whatsappHref = whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${prefilledMessage}` : '#';

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 25 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 25 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <section
      id="home"
      className="relative min-h-[auto] sm:min-h-screen flex items-center overflow-hidden pt-28 pb-16 sm:py-0"
    >
      {/* Background gradients */}
      <div className="absolute inset-0 gradient-hero" />
      <div className="absolute top-20 -left-40 w-[600px] h-[600px] rounded-full bg-primary/[0.04] blur-[100px]" />
      <div className="absolute bottom-20 -right-40 w-[500px] h-[500px] rounded-full bg-accent/[0.06] blur-[80px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-primary/[0.02] blur-[120px]" />

      {/* Floating decorative circles */}
      <div className="absolute top-32 left-20 w-3 h-3 rounded-full bg-primary/20 animate-float" />
      <div className="absolute top-60 right-40 w-2 h-2 rounded-full bg-accent/30 animate-float-slow" />
      <div className="absolute bottom-40 left-1/3 w-4 h-4 rounded-full bg-primary/10 animate-float" style={{ animationDelay: "2s" }} />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center min-h-[auto] sm:min-h-[80vh]">
          {/* Left Content */}
          <div className="space-y-8 pt-20 lg:pt-0">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 text-primary text-sm font-medium border border-primary/10">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                Clinical Dietitian & Nutrition Consultant
              </span>
            </motion.div>

            {/* Main Heading */}
            <div>
              <motion.h1
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1 }}
                className="text-3xl sm:text-5xl lg:text-[72px] font-extrabold leading-[1.1] tracking-tight font-[var(--font-heading)] max-w-[95%] sm:max-w-none"
              >
                <span className="text-dark">Eat Right.</span>
                <br />
                <span className="gradient-text">Heal Naturally.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.25 }}
                className="mt-4 text-lg sm:text-2xl text-text-light font-medium"
              >
                Personalized Nutrition Plans
                <br />
                <span className="text-primary">Designed Around You.</span>
              </motion.p>
            </div>

            {/* Supporting Text */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-sm sm:text-lg text-text-muted leading-relaxed w-full"
            >
              Helping people manage diabetes, PCOS, thyroid, weight loss,
              pregnancy nutrition, kidney disease, heart health and lifestyle
              disorders through evidence-based nutrition.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.55 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto"
            >
              <MagneticButton
                href="/#contact"
                openBookingModal={true}
                variant="primary"
                size="lg"
                icon="calendar-check"
                className="w-full sm:w-auto"
              >
                Book Consultation
              </MagneticButton>

              <MagneticButton
                href={whatsappHref}
                variant="whatsapp"
                size="lg"
                icon="whatsapp"
                disabled={!whatsappNumber}
                ariaLabel="Chat with us on WhatsApp"
                title="Chat with us on WhatsApp"
                className="w-full sm:w-auto"
                onClick={() => {
                  if (!whatsappNumber) {
                    console.warn("[WhatsApp] Contact number is missing or invalid in configuration.");
                  }
                }}
              >
                WhatsApp
              </MagneticButton>
            </motion.div>

            {/* Social Proof */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.7 }}
              className="flex flex-wrap items-center gap-4 sm:gap-6 pt-4"
            >
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 border-2 border-white flex items-center justify-center text-[10px] font-bold text-primary"
                    >
                      {["A", "S", "P", "R"][i - 1]}
                    </div>
                  ))}
                </div>
                <div className="text-sm">
                  <span className="font-semibold text-dark">500+</span>
                  <span className="text-text-muted ml-1">Happy Clients</span>
                </div>
              </div>
              <div className="h-8 w-px bg-gray-200" />
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <i key={i} className="bi bi-star-fill text-accent text-sm" />
                ))}
                <span className="text-sm font-semibold text-dark ml-1">4.9</span>
              </div>
            </motion.div>
          </div>

          {/* Right Side - Interactive 3D Bowl Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="relative h-[400px] sm:h-[500px] lg:h-[600px] hidden md:block"
            style={{ perspective: 1200 }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <motion.div
              style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }}
              className="w-full h-full relative flex items-center justify-center"
            >
              {/* Organic glowing blob behind the image */}
              <div className="absolute inset-4 bg-gradient-to-br from-primary/30 to-accent/30 rounded-full blur-[80px]" style={{ transform: "translateZ(-50px)" }} />

              <div
                className="relative w-[90%] h-[90%] rounded-[40px] shadow-[0_30px_60px_rgba(30,142,90,0.15)] overflow-hidden bg-white/50 border border-white/40 transform-gpu"
                style={{ transform: "translateZ(30px)" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/imgs/hero-bowl.png"
                  alt="Premium Nutrition Bowl"
                  className="w-full h-full object-cover scale-[1.02] hover:scale-100 transition-transform duration-1000"
                />
              </div>
              
              {/* Floating decorative elements in 3D space */}
              <motion.div 
                className="absolute top-10 right-4 text-primary/40 text-5xl"
                style={{ transform: "translateZ(80px)" }}
                animate={{ y: [0, 15, 0], rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
              >
                <i className="bi bi-flower1" />
              </motion.div>
              <motion.div 
                className="absolute bottom-12 left-2 text-accent/50 text-4xl"
                style={{ transform: "translateZ(60px)" }}
                animate={{ y: [0, -12, 0], rotate: -45 }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              >
                <i className="bi bi-apple" />
              </motion.div>
              <motion.div 
                className="absolute top-1/2 -left-6 text-primary/30 text-6xl"
                style={{ transform: "translateZ(40px)" }}
                animate={{ y: [0, 20, 0], x: [0, 10, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              >
                <i className="bi bi-egg-fried" />
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </div>
      

    </section>
  );
}
