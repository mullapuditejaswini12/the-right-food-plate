"use client";

import { motion, AnimatePresence } from "framer-motion";
import { config } from "@/lib/config";
import { useBooking, PackageSelection } from "./Booking/BookingContext";
import { useState } from "react";

// Key highlights to surface in the confirmation panel per package
const PACKAGE_HIGHLIGHTS: Record<string, string[]> = {
  '11111111-1111-1111-1111-111111111111': [
    '30–45 Minute Online Video Consultation',
    'Complete Health Assessment',
    'Personalized Nutrition Guidance',
    'FREE One Week Starter Meal Guide',
  ],
  '33333333-3333-3333-3333-333333333333': [
    'Customized Diet Plan',
    'Indian Food Alternatives & Grocery Suggestions',
    'Lab Report Review',
    'FREE One Week Follow-up Support',
  ],
  '22222222-2222-2222-2222-222222222222': [
    'Weekly Progress Tracking & Diet Adjustments',
    'WhatsApp Guidance (Business Hours)',
    'Habit Coaching & Accountability',
    'Grocery Planning & Healthy Recipes',
  ],
  '44444444-4444-4444-4444-444444444444': [
    'Weekly Video Follow-up',
    'Unlimited Diet Adjustments',
    'Priority WhatsApp Support',
    'Monthly Progress Report',
  ],
};

export default function Pricing() {
  const { setSelectedPackage, setSelectedAddons, setIsOpen, setIntendedPackage } = useBooking();
  const [pendingPackage, setPendingPackage] = useState<PackageSelection | null>(null);

  const handleCardClick = (pkg: PackageSelection) => {
    if (pkg.id === '33333333-3333-3333-3333-333333333333') {
      // Recommended Plan: open the booking modal to start with Basic Consultation first
      setSelectedPackage(null);
      setIntendedPackage(pkg.id);
      setIsOpen(true);
      return;
    }
    setPendingPackage(pkg);
    
    // Scroll confirmation panel into view on mobile
    setTimeout(() => {
      document.getElementById('pkg-confirm')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  };

  const handleConfirmBooking = () => {
    if (!pendingPackage) return;
    setSelectedPackage(pendingPackage);
    setSelectedAddons([]); // Add-ons are no longer selected publicly
    setPendingPackage(null);
    setIsOpen(true);
  };

  const handleComparePlans = () => {
    setPendingPackage(null);
    document.querySelector('table')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="pricing" className="py-24 bg-gray-50 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[1000px] bg-primary/5 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

      <div className="container mx-auto px-4 max-w-7xl relative z-10">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-bold mb-4 uppercase tracking-wider">
            Consultation Packages
          </span>
          <h2 className="text-4xl md:text-5xl font-bold font-[var(--font-heading)] text-dark mb-6">
            Choose the Right Program for Your Health Goals
          </h2>
          <p className="text-text-light text-lg">
            Choose the level of guidance and support that best fits your lifestyle and goals.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-8">
          {config.business.packages.map((pkg, index) => {
            const isPopular = pkg.id === '44444444-4444-4444-4444-444444444444';
            const isSelected = pendingPackage?.id === pkg.id;
            return (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className={`relative bg-white rounded-3xl p-6 sm:p-8 flex flex-col h-full shadow-lg transition-all duration-300 hover:-translate-y-2 border cursor-pointer
                  ${isSelected
                    ? 'border-primary ring-4 ring-primary/20 shadow-2xl shadow-primary/10 scale-[1.02]'
                    : isPopular
                    ? 'border-primary ring-4 ring-primary/10 hover:shadow-2xl'
                    : 'border-gray-100 hover:shadow-2xl hover:border-gray-200'
                  }`}
                onClick={() => handleCardClick(pkg)}
              >
                {pkg.badge && (
                  <div className={`absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm whitespace-nowrap ${isPopular ? 'bg-primary text-white' : 'bg-dark text-white'}`}>
                    {pkg.badge}
                  </div>
                )}

                {isSelected && (
                  <div className="absolute top-3 right-3 w-7 h-7 bg-primary rounded-full flex items-center justify-center shadow-lg">
                    <i className="bi bi-check text-white font-bold"></i>
                  </div>
                )}

                <div className="mb-6 mt-2">
                  <h3 className="text-xl font-bold font-[var(--font-heading)] text-dark mb-2">{pkg.name}</h3>
                  {pkg.tagline && <p className="text-sm text-text-light">{pkg.tagline}</p>}
                </div>

                <div className="mb-8">
                  <div className="flex items-end gap-1">
                    <span className="text-4xl font-bold text-dark">₹{pkg.price}</span>
                    {pkg.priceSuffix && <span className="text-text-muted mb-1 font-medium">{pkg.priceSuffix}</span>}
                  </div>
                </div>

                <div className="flex-1 space-y-4 mb-8">
                  {pkg.features.map((feature, i) => (
                    <div key={i} className="flex items-start gap-3 text-sm text-dark font-medium">
                      <i className="bi bi-check-circle-fill text-primary mt-0.5 shrink-0"></i>
                      <span className="leading-tight">{feature}</span>
                    </div>
                  ))}

                  {pkg.freebie && (
                    <div className="mt-6 pt-4 border-t border-dashed border-gray-200">
                      <div className="flex items-start gap-3 text-sm font-bold text-rose-500">
                        <i className="bi bi-gift-fill mt-0.5 shrink-0 text-rose-400"></i>
                        <span>{pkg.freebie}</span>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); handleCardClick(pkg); }}
                  className={`w-full py-4 rounded-2xl font-bold transition-all mt-auto ${
                    isSelected
                      ? 'bg-primary text-white shadow-lg shadow-primary/30'
                      : isPopular
                      ? 'bg-primary text-white shadow-lg shadow-primary/30 hover:bg-primary-dark hover:shadow-xl'
                      : 'bg-gray-50 text-dark border border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                  }`}
                >
                  {pkg.id === '33333333-3333-3333-3333-333333333333' ? pkg.ctaLabel : isSelected ? '✓ Selected' : pkg.ctaLabel}
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Confirmation Panel */}
        <AnimatePresence mode="wait">
          {pendingPackage && (
            <motion.div
              id="pkg-confirm"
              key={pendingPackage.id}
              initial={{ opacity: 0, y: -16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="max-w-3xl mx-auto mb-10 bg-white rounded-3xl border-2 border-primary/30 shadow-2xl shadow-primary/10 overflow-hidden"
            >
              {/* Header row */}
              <div className="bg-primary/5 px-6 sm:px-8 py-5 flex items-center gap-4 border-b border-primary/10">
                {(() => {
                  const fullPkg = config.business.packages.find(p => p.id === pendingPackage.id);
                  const priceSuffix = fullPkg && 'priceSuffix' in fullPkg ? (fullPkg as { priceSuffix?: string }).priceSuffix : undefined;
                  return (
                    <>
                      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center shrink-0 shadow-md">
                        <i className="bi bi-check text-white text-xl font-bold"></i>
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-bold uppercase tracking-widest text-primary mb-0.5">You Selected</div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="text-xl font-bold text-dark font-[var(--font-heading)]">{pendingPackage.name}</span>
                          <span className="text-2xl font-bold text-primary">₹{pendingPackage.price}</span>
                          {priceSuffix && <span className="text-text-muted text-sm font-medium">{priceSuffix}</span>}
                        </div>
                      </div>
                    </>
                  );
                })()}
                <button
                  onClick={() => setPendingPackage(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-text-muted hover:text-dark transition-colors shrink-0"
                  aria-label="Dismiss"
                >
                  <i className="bi bi-x"></i>
                </button>
              </div>

              {/* Highlights */}
              <div className="px-6 sm:px-8 py-5">
                <div className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">Includes</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(PACKAGE_HIGHLIGHTS[pendingPackage.id] || []).map((h, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-dark font-medium">
                      <i className="bi bi-check-circle-fill text-primary shrink-0"></i>
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="px-6 sm:px-8 py-5 border-t border-gray-100 flex flex-wrap gap-3 items-center">
                <button
                  onClick={handleConfirmBooking}
                  className="flex-1 sm:flex-none px-6 py-3.5 bg-primary text-white rounded-2xl font-bold hover:bg-primary-dark transition-all shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 flex items-center justify-center gap-2"
                >
                  Continue to Booking <i className="bi bi-arrow-right"></i>
                </button>
                <button
                  onClick={handleComparePlans}
                  className="flex-1 sm:flex-none px-5 py-3.5 bg-gray-50 text-dark border border-gray-200 rounded-2xl font-medium hover:bg-gray-100 transition-all flex items-center justify-center gap-2"
                >
                  <i className="bi bi-table"></i> Compare Plans
                </button>
                <button
                  onClick={() => setPendingPackage(null)}
                  className="flex-1 sm:flex-none px-5 py-3.5 bg-white text-text-muted border border-gray-200 rounded-2xl font-medium hover:text-dark hover:border-gray-300 transition-all flex items-center justify-center gap-2"
                >
                  <i className="bi bi-arrow-left"></i> Change Plan
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
