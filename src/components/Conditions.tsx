"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import AnimatedSection from "./AnimatedSection";
import SectionHeading from "./SectionHeading";
import ServiceModal, { ModalData } from "./ServiceModal";

const conditions: ModalData[] = [
  {
    icon: "bi-droplet",
    title: "Diabetes",
    description: "Blood sugar management through balanced nutrition, glycemic control, and sustainable meal planning.",
    whoItsFor: ["Type 1 & Type 2 Diabetics", "Pre-diabetics", "Gestational Diabetics"],
    benefits: ["Stabilize blood sugar levels", "Reduce HbA1c", "Lower dependency on medication"],
    whatsIncluded: ["Low GI meal plans", "Carb counting guides", "Continuous monitoring"],
    faqs: [{ question: "Can I reverse my diabetes?", answer: "Type 2 diabetes can often go into remission with strict dietary adherence and weight management." }]
  },
  {
    icon: "bi-lungs",
    title: "Kidney Disease",
    description: "Renal-friendly nutrition therapy to manage electrolytes, protein, and fluid intake for optimal kidney health.",
    whoItsFor: ["CKD Patients", "Dialysis Patients", "Post-transplant Patients"],
    benefits: ["Delay disease progression", "Manage potassium and phosphorus", "Maintain energy"],
    whatsIncluded: ["Renal diet charts", "Fluid restriction guidelines", "Regular lab test reviews"],
    faqs: [{ question: "Is this safe for dialysis?", answer: "Yes, our plans are strictly adapted based on your nephrologist's guidelines and dialysis schedule." }]
  },
  {
    icon: "bi-activity",
    title: "Liver Disorders",
    description: "Liver-supportive nutrition plans focusing on detoxification support and hepatic function improvement.",
    whoItsFor: ["Fatty Liver (NAFLD/NASH)", "Cirrhosis Patients", "Hepatitis Patients"],
    benefits: ["Reduce liver fat", "Improve liver enzymes", "Manage symptoms"],
    whatsIncluded: ["Hepatic diet protocols", "Supplement guidance", "Lifestyle modification plan"],
    faqs: [{ question: "Can nutrition cure fatty liver?", answer: "NAFLD is highly responsive to dietary changes and weight loss, often completely reversing early stages." }]
  },
  {
    icon: "bi-heart-pulse",
    title: "Heart Diseases",
    description: "Cardio-protective diets low in sodium and saturated fats, rich in omega-3s and heart-healthy nutrients.",
    whoItsFor: ["Hypertension Patients", "High Cholesterol Patients", "Post-Cardiac Event Patients"],
    benefits: ["Lower blood pressure", "Improve lipid profile", "Enhance cardiovascular endurance"],
    whatsIncluded: ["Heart-healthy meal charts", "Sodium management guides", "Fat-quality education"],
    faqs: [{ question: "Do I have to stop eating salt entirely?", answer: "No, we focus on optimal sodium balance rather than complete elimination." }]
  },
  {
    icon: "bi-speedometer2",
    title: "Weight Management",
    description: "Sustainable weight loss and gain programs with calorie-balanced, nutrient-dense meal strategies.",
    whoItsFor: ["Obesity Management", "Underweight Individuals", "Athletes needing weight class adjustments"],
    benefits: ["Sustainable body composition changes", "No crash dieting", "Improved metabolism"],
    whatsIncluded: ["Caloric manipulation plans", "Macronutrient breakdown", "Weekly check-ins"],
    faqs: [{ question: "Is this a keto diet?", answer: "No, we believe in balanced, sustainable diets that include all macronutrients." }]
  },
  {
    icon: "bi-shield-plus",
    title: "Thyroid Disorders",
    description: "Thyroid-supportive nutrition addressing iodine, selenium, and nutrient needs for hypo/hyperthyroidism.",
    whoItsFor: ["Hypothyroidism", "Hyperthyroidism", "Hashimoto's Thyroiditis"],
    benefits: ["Boost metabolism", "Manage fatigue", "Reduce inflammation"],
    whatsIncluded: ["Thyroid-specific meal plans", "Goitrogen management", "Nutrient optimization"],
    faqs: [{ question: "Can diet replace thyroid meds?", answer: "No, but it can significantly improve symptoms and optimize the medication's effectiveness." }]
  },
  {
    icon: "bi-gender-female",
    title: "PCOS",
    description: "Hormone-balancing nutrition to manage insulin resistance, inflammation, and PCOS symptoms naturally.",
    whoItsFor: ["Women with PCOS/PCOD", "Women experiencing hormonal imbalances"],
    benefits: ["Regulate menstrual cycles", "Manage weight", "Reduce acne and hair fall"],
    whatsIncluded: ["Insulin-sensitizing diet plans", "Seed cycling guides", "Anti-inflammatory protocols"],
    faqs: [{ question: "How long does it take to see changes?", answer: "Hormonal shifts typically take 3-6 months of consistent nutritional intervention." }]
  },
  {
    icon: "bi-brightness-high",
    title: "Digestive Disorders",
    description: "Gut-healing nutrition for IBS, acid reflux, bloating, and digestive comfort with targeted dietary protocols.",
    whoItsFor: ["IBS/IBD Patients", "GERD/Acid Reflux Sufferers", "People with chronic bloating"],
    benefits: ["Identify trigger foods", "Heal gut lining", "Restore microbiome balance"],
    whatsIncluded: ["Low FODMAP protocols", "Elimination diet guidance", "Gut-healing recipes"],
    faqs: [{ question: "Will I have to eliminate foods forever?", answer: "Usually no. After a healing phase, many foods can be successfully reintroduced." }]
  },
  {
    icon: "bi-bandaid",
    title: "Cancer Nutrition",
    description: "Nutritional support during cancer treatment to maintain strength, immunity, and quality of life.",
    whoItsFor: ["Patients undergoing Chemo/Radiation", "Cancer Survivors"],
    benefits: ["Preserve lean body mass", "Manage treatment side effects", "Support immune function"],
    whatsIncluded: ["Oncology nutrition plans", "Symptom management strategies", "Recovery diets"],
    faqs: [{ question: "Is this approved by oncologists?", answer: "Yes, our clinical protocols complement standard oncological treatments." }]
  },
  {
    icon: "bi-balloon-heart",
    title: "Pregnancy Nutrition",
    description: "Complete prenatal and postnatal nutrition for healthy fetal development and maternal wellness.",
    whoItsFor: ["Expecting Mothers", "Postpartum Mothers", "Pre-conception Planning"],
    benefits: ["Optimal fetal growth", "Manage morning sickness", "Healthy weight gain"],
    whatsIncluded: ["Trimester-specific plans", "Lactation support diets", "Nutrient deficiency correction"],
    faqs: [{ question: "Can I manage gestational diabetes?", answer: "Absolutely. We specialize in managing GDM through targeted nutrition." }]
  },
  {
    icon: "bi-trophy",
    title: "Sports Nutrition",
    description: "Performance-focused nutrition for athletes and fitness enthusiasts to optimize energy and recovery.",
    whoItsFor: ["Professional Athletes", "Marathon Runners", "Gym Enthusiasts"],
    benefits: ["Enhance performance", "Accelerate recovery", "Optimize body composition"],
    whatsIncluded: ["Pre/Post workout macros", "Hydration strategies", "Supplement protocols"],
    faqs: [{ question: "Do you provide supplement advice?", answer: "Yes, we recommend evidence-based, safe sports supplements when necessary." }]
  },
  {
    icon: "bi-person-hearts",
    title: "Senior Nutrition",
    description: "Age-appropriate nutrition addressing bone health, muscle preservation, and chronic condition management.",
    whoItsFor: ["Elderly Individuals", "Post-menopausal Women", "Seniors with multiple conditions"],
    benefits: ["Prevent muscle loss", "Support bone density", "Improve digestive comfort"],
    whatsIncluded: ["Easy-to-chew meal plans", "Nutrient-dense recipes", "Hydration management"],
    faqs: [{ question: "Are the recipes complicated?", answer: "No, we focus on simple, traditional recipes that are easy to prepare and digest." }]
  }
];

export default function Conditions() {
  const [selectedCondition, setSelectedCondition] = useState<ModalData | null>(null);

  return (
    <section id="conditions" className="section-padding relative overflow-hidden bg-secondary/30">
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary/[0.02] rounded-full blur-[100px]" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <SectionHeading
          label="Conditions We Treat"
          title="Expert Nutrition for Every Condition"
          subtitle="Specialized evidence-based digital nutrition therapy tailored to your specific health needs."
        />

        <div className="flex flex-wrap justify-center gap-3 md:gap-4">
          {conditions.map((condition, i) => (
            <AnimatedSection key={condition.title} delay={i * 0.04}>
              <motion.button
                id={`condition-${condition.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                onClick={() => setSelectedCondition(condition)}
                className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full text-sm font-medium transition-all duration-300 cursor-pointer bg-white text-text-light border border-gray-100 hover:border-primary/20 hover:text-primary hover:bg-primary/5 shadow-sm"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
              >
                <i className={`bi ${condition.icon}`} />
                {condition.title}
                <i className="bi bi-arrow-up-right text-[10px] ml-1 opacity-50" />
              </motion.button>
            </AnimatedSection>
          ))}
        </div>
      </div>

      <ServiceModal 
        isOpen={!!selectedCondition} 
        onClose={() => setSelectedCondition(null)} 
        data={selectedCondition} 
      />
    </section>
  );
}
