"use client";

import Navbar from "@/components/Navbar";
import ScrollProgress from "@/components/ScrollProgress";
import Hero from "@/components/Hero";
import About from "@/components/About";
import WhyChooseMe from "@/components/WhyChooseMe";
import Services from "@/components/Services";
import Conditions from "@/components/Conditions";
import HowItWorks from "@/components/HowItWorks";
import SuccessStories from "@/components/SuccessStories";
import LifestyleGallery from "@/components/LifestyleGallery";
import Pricing from "@/components/Pricing";
import PricingComparison from "@/components/PricingComparison";
import Blog from "@/components/Blog";
import FAQ from "@/components/FAQ";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import PageScrollHandler from "@/components/PageScrollHandler";

export default function Home() {
  return (
    <>
      <PageScrollHandler />
      <main className="page-transition">
        <ScrollProgress />
        <Navbar />
        <Hero />
        <About />
        <WhyChooseMe />
        <Services />
        <Conditions />
        <HowItWorks />
        <Pricing />
        <PricingComparison />
        <SuccessStories />
        <LifestyleGallery />
        <Blog />
        <FAQ />
        <CTASection />
        <Footer />
        <FloatingWhatsApp />
      </main>
    </>
  );
}
