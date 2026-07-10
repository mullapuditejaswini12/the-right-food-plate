"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import AnimatedSection from "./AnimatedSection";
import SectionHeading from "./SectionHeading";
import ServiceModal, { ModalData } from "./ServiceModal";

const services: (ModalData & { gradient: string; span: string; large: boolean })[] = [
  {
    title: "Online Consultation",
    description: "Virtual nutrition consultations from the comfort of your home with personalized guidance.",
    icon: "bi-camera-video",
    gradient: "from-[#1E8E5A] to-[#2AAE6E]",
    span: "sm:col-span-2 lg:col-span-2",
    large: true,
    whoItsFor: ["Busy professionals", "People residing outside the city", "Anyone seeking convenient expert advice"],
    benefits: ["Save travel time", "Flexible scheduling", "Access from anywhere", "Digital diet plans"],
    whatsIncluded: ["1-on-1 video call (45 mins)", "Comprehensive health assessment", "Customized diet protocol", "1 week of WhatsApp support"],
    faqs: [{ question: "Which platform is used?", answer: "We use secure Google Meet for all our online consultations." }]
  },
  {
    title: "Personalized Diet Plans",
    description: "Custom meal plans tailored to your health goals, preferences, and medical conditions.",
    icon: "bi-journal-medical",
    gradient: "from-[#103524] to-[#1E8E5A]",
    span: "",
    large: false,
    whoItsFor: ["People struggling with generic diets", "Those with specific nutritional requirements"],
    benefits: ["Tailored to your taste", "Culturally appropriate meals", "Easy to source ingredients"],
    whatsIncluded: ["Weekly meal charts", "Grocery lists", "Recipe alternatives"],
    faqs: [{ question: "Do I have to eat bland food?", answer: "No! Diet plans are customized to include delicious, healthy variations of foods you already love." }]
  },
  {
    title: "Weight Management",
    description: "Sustainable weight loss and gain programs that work with your body, not against it.",
    icon: "bi-speedometer",
    gradient: "from-[#FFD166] to-[#FFB84D]",
    span: "",
    large: false,
    whoItsFor: ["Individuals looking for fat loss", "Underweight individuals needing muscle gain"],
    benefits: ["No starvation", "Metabolism boosting", "Sustainable results"],
    whatsIncluded: ["Body composition analysis", "Caloric manipulation plan", "Progress tracking"],
    faqs: [{ question: "How fast will I see results?", answer: "Healthy weight management takes time. Most clients see sustainable changes within 3-4 weeks." }]
  },
  {
    title: "Medical Nutrition Therapy",
    description: "Specialized nutrition protocols for diabetes, kidney, liver, and heart conditions.",
    icon: "bi-heart-pulse",
    gradient: "from-[#6366f1] to-[#8b5cf6]",
    span: "sm:col-span-2 lg:col-span-2",
    large: true,
    whoItsFor: ["Patients diagnosed with chronic conditions", "Pre-diabetics", "Individuals with high cholesterol"],
    benefits: ["Disease management", "Reduced dependency on medication", "Improved blood markers"],
    whatsIncluded: ["Lab report analysis", "Clinical dietary intervention", "Physician collaboration (if needed)"],
    faqs: [{ question: "Can this replace my medication?", answer: "No. Nutrition therapy works alongside your prescribed medical treatment." }]
  },
  {
    title: "Lifestyle Nutrition",
    description: "Holistic nutrition guidance for busy professionals to optimize energy and wellbeing.",
    icon: "bi-sun",
    gradient: "from-[#f59e0b] to-[#f97316]",
    span: "",
    large: false,
    whoItsFor: ["Corporate workers", "People with erratic schedules"],
    benefits: ["Higher energy levels", "Better sleep", "Reduced stress eating"],
    whatsIncluded: ["Quick meal prep ideas", "Travel nutrition tips", "Supplement recommendations"],
    faqs: [{ question: "What if I travel frequently?", answer: "We provide strategies for eating healthy at restaurants and airports." }]
  },
  {
    title: "Family Nutrition",
    description: "Balanced nutrition plans for the whole family across all age groups.",
    icon: "bi-house-heart",
    gradient: "from-[#ec4899] to-[#f43f5e]",
    span: "",
    large: false,
    whoItsFor: ["Families wanting to eat healthier together", "Parents of picky eaters"],
    benefits: ["Cook one meal for everyone", "Prevent childhood obesity", "Establish healthy habits"],
    whatsIncluded: ["Family meal planning guide", "Kid-friendly recipes", "Pantry makeover guide"],
    faqs: [{ question: "Do I have to cook separate meals?", answer: "Absolutely not. Our goal is to unify the family diet." }]
  },
  {
    title: "Pregnancy Care",
    description: "Expert prenatal and postnatal nutrition guidance for healthy mother and baby.",
    icon: "bi-person-hearts",
    gradient: "from-[#14b8a6] to-[#06b6d4]",
    span: "",
    large: false,
    whoItsFor: ["Expecting mothers", "Postpartum mothers", "Women planning pregnancy"],
    benefits: ["Optimal fetal development", "Gestational diabetes prevention", "Healthy postpartum recovery"],
    whatsIncluded: ["Trimester-specific diet plans", "Lactation support", "Safe supplement guidance"],
    faqs: [{ question: "When should I start?", answer: "Ideally during preconception, but any trimester is a great time to begin." }]
  },
  {
    title: "Corporate Wellness",
    description: "Workplace nutrition programs and workshops for healthier, more productive teams.",
    icon: "bi-buildings",
    gradient: "from-[#3b82f6] to-[#6366f1]",
    span: "",
    large: false,
    whoItsFor: ["HR Managers", "Corporate Teams", "Startup Founders"],
    benefits: ["Reduced sick days", "Higher productivity", "Improved employee morale"],
    whatsIncluded: ["Group webinars", "Executive 1-on-1s", "Cafeteria menu auditing"],
    faqs: [{ question: "Do you offer group discounts?", answer: "Yes, we have customized corporate packages based on team size." }]
  },
];

export default function Services() {
  const [selectedService, setSelectedService] = useState<ModalData | null>(null);

  return (
    <section id="services" className="section-padding relative overflow-hidden">
      <div className="absolute top-40 left-0 w-96 h-96 bg-primary/[0.02] rounded-full blur-[100px]" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <SectionHeading
          label="Our Services"
          title="Nutrition Solutions for Every Need"
          subtitle="Comprehensive digital nutrition services designed to help you achieve optimal health."
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {services.map((service, i) => (
            <AnimatedSection
              key={service.title}
              delay={i * 0.06}
              className={service.span}
            >
              <motion.div
                id={`service-${service.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                onClick={() => setSelectedService(service)}
                whileHover={{ y: -6, transition: { duration: 0.3 } }}
                className={`group relative overflow-hidden rounded-[var(--radius)] cursor-pointer h-full ${
                  service.large ? "min-h-[220px]" : "min-h-[200px]"
                }`}
              >
                {/* Background gradient */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${service.gradient} opacity-90 group-hover:opacity-100 transition-opacity duration-500`}
                />

                {/* Pattern overlay */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-4 right-4 w-32 h-32 border-2 border-white/30 rounded-full" />
                  <div className="absolute bottom-4 left-4 w-20 h-20 border border-white/20 rounded-full" />
                </div>

                {/* Content */}
                <div className="relative z-10 p-7 flex flex-col justify-between h-full">
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                      <i className={`bi ${service.icon} text-white text-xl`} />
                    </div>
                    <h3
                      className={`font-bold text-white mb-2 font-[var(--font-heading)] ${
                        service.large ? "text-2xl" : "text-xl"
                      }`}
                    >
                      {service.title}
                    </h3>
                    <p className="text-white/80 text-sm leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-5">
                    <span className="inline-flex items-center gap-2 text-white text-sm font-medium group-hover:gap-3 transition-all duration-300">
                      Learn More
                      <i className="bi bi-arrow-right" />
                    </span>
                  </div>
                </div>
              </motion.div>
            </AnimatedSection>
          ))}
        </div>
      </div>

      <ServiceModal 
        isOpen={!!selectedService} 
        onClose={() => setSelectedService(null)} 
        data={selectedService} 
      />
    </section>
  );
}
