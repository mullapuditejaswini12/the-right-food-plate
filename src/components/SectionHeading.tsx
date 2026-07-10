"use client";

import AnimatedSection from "./AnimatedSection";

interface SectionHeadingProps {
  label?: string;
  title: string;
  subtitle?: string;
  centered?: boolean;
  light?: boolean;
}

export default function SectionHeading({
  label,
  title,
  subtitle,
  centered = true,
  light = false,
}: SectionHeadingProps) {
  return (
    <div className={`mb-16 md:mb-20 ${centered ? "text-center" : ""}`}>
      {label && (
        <AnimatedSection delay={0}>
          <span
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium tracking-wide mb-6 ${
              light
                ? "bg-white/10 text-white/80 border border-white/20"
                : "bg-primary/5 text-primary border border-primary/10"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            {label}
          </span>
        </AnimatedSection>
      )}
      <AnimatedSection delay={0.1} blur>
        <h2
          className={`text-3xl sm:text-4xl md:text-5xl lg:text-[56px] font-bold leading-[1.1] tracking-tight mb-6 font-[var(--font-heading)] ${
            light ? "text-white" : "text-dark"
          }`}
        >
          {title}
        </h2>
      </AnimatedSection>
      {subtitle && (
        <AnimatedSection delay={0.2}>
          <p
            className={`text-lg md:text-xl max-w-2xl leading-relaxed ${
              centered ? "mx-auto" : ""
            } ${light ? "text-white/70" : "text-text-light"}`}
          >
            {subtitle}
          </p>
        </AnimatedSection>
      )}
    </div>
  );
}
