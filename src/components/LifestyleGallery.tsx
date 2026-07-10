"use client";

import { motion } from "framer-motion";
import AnimatedSection from "./AnimatedSection";
import SectionHeading from "./SectionHeading";

const gallery = [
  {
    title: "Healthy Recipes",
    subtitle: "Delicious & Nutritious",
    icon: "bi-egg-fried",
    gradient: "from-amber-400 to-orange-500",
    span: "col-span-2 row-span-2",
    height: "h-[400px]",
  },
  {
    title: "Balanced Meals",
    subtitle: "Perfect Portions",
    icon: "bi-cup-hot",
    gradient: "from-emerald-400 to-teal-500",
    span: "",
    height: "h-[190px]",
  },
  {
    title: "Nutrition Tips",
    subtitle: "Science-backed Advice",
    icon: "bi-lightbulb",
    gradient: "from-blue-400 to-indigo-500",
    span: "",
    height: "h-[190px]",
  },
  {
    title: "Lifestyle",
    subtitle: "Mindful Living",
    icon: "bi-flower1",
    gradient: "from-purple-400 to-pink-500",
    span: "col-span-2",
    height: "h-[190px]",
  },
];

export default function LifestyleGallery() {
  return (
    <section className="section-padding relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <SectionHeading
          label="Healthy Living"
          title="A Lifestyle, Not a Diet"
          subtitle="Embrace a healthier, happier you with nutrition that fits your life."
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {gallery.map((item, i) => (
            <AnimatedSection
              key={item.title}
              delay={i * 0.1}
              className={item.span}
            >
              <motion.a
                href="#blog"
                whileHover={{ y: -6, scale: 1.01 }}
                transition={{ duration: 0.3 }}
                className={`block relative overflow-hidden rounded-[var(--radius)] cursor-pointer group ${item.height}`}
              >
                {/* Gradient Background */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${item.gradient} transition-all duration-500`}
                />

                {/* Decorative elements */}
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full border-2 border-white/30 group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full border border-white/20 group-hover:scale-110 transition-transform duration-700" />
                </div>

                {/* Content */}
                <div className="relative z-10 h-full flex flex-col justify-end p-6 md:p-8">
                  <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <i className={`bi ${item.icon} text-white text-xl`} />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-white mb-1 font-[var(--font-heading)]">
                    {item.title}
                  </h3>
                  <p className="text-white/70 text-sm">{item.subtitle}</p>
                </div>
              </motion.a>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
}
