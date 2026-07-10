"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useInView } from "framer-motion";

const stats = [
  { value: 500, suffix: "+", label: "Consultations", icon: "bi-people-fill" },
  { value: 100, suffix: "+", label: "Personalized Diet Plans", icon: "bi-clipboard2-check-fill" },
  { value: 95, suffix: "%", label: "Client Satisfaction", icon: "bi-emoji-smile-fill" },
  { value: 24, suffix: "hr", label: "WhatsApp Support", icon: "bi-clock-fill" },
];

function AnimatedCounter({ target, suffix, inView }: { target: number; suffix: string; inView: boolean }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const increment = target / 60;
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 25);
    return () => clearInterval(timer);
  }, [inView, target]);

  return (
    <span className="text-3xl md:text-4xl lg:text-5xl font-extrabold gradient-text font-[var(--font-heading)]">
      {count}
      {suffix}
    </span>
  );
}

export default function TrustBar() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="relative -mt-16 z-20 px-6 lg:px-8">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 40 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8 }}
        className="max-w-6xl mx-auto"
      >
        <div className="glass rounded-[var(--radius)] p-8 md:p-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="text-center space-y-2"
              >
                <div className="w-12 h-12 mx-auto rounded-2xl bg-primary/5 flex items-center justify-center mb-3">
                  <i className={`bi ${stat.icon} text-xl text-primary`} />
                </div>
                <AnimatedCounter target={stat.value} suffix={stat.suffix} inView={isInView} />
                <p className="text-sm md:text-base text-text-muted font-medium">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
