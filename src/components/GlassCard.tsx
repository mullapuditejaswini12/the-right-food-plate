"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
  padding?: string;
}

export default function GlassCard({
  children,
  className = "",
  hover = true,
  glow = false,
  padding = "p-6 md:p-8",
}: GlassCardProps) {
  return (
    <motion.div
      className={`
        glass rounded-[var(--radius)] ${padding}
        ${hover ? "hover-glow cursor-pointer" : ""}
        ${glow ? "gradient-border" : ""}
        transition-all duration-500
        ${className}
      `}
      whileHover={hover ? { y: -6, transition: { duration: 0.3 } } : {}}
    >
      {children}
    </motion.div>
  );
}
