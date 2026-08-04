"use client";

import { motion } from "framer-motion";
import { useBooking, PackageSelection } from "./BookingContext";
import { config } from "@/lib/config";

export default function Step3PackageSelection() {
  const { selectedPackage, setSelectedPackage, setCurrentStep, intendedPackage } = useBooking();

  const handleSelect = (pkg: PackageSelection) => {
    setSelectedPackage({ id: pkg.id, name: pkg.name, price: pkg.price });
    setCurrentStep(5); // Go to Review
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col h-full"
    >
      <div className="text-center mb-6">
        <span className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-[10px] font-bold mb-3 uppercase tracking-wider">Step 4 of 6</span>
        <h3 className="text-2xl font-bold text-dark font-[var(--font-heading)] mb-2">Select Package</h3>
        <p className="text-text-light text-sm">Choose the right plan for your goals.</p>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar pb-4">
        {intendedPackage === 'plan-personalized-diet' && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-2xl text-blue-900 text-sm">
            <h4 className="font-bold mb-1 flex items-center gap-2">
              <i className="bi bi-info-circle-fill text-blue-500"></i> Personalized Diet Plan
            </h4>
            <p>This program is available only after your consultation. Your dietitian will determine whether this plan is appropriate for you and confirm the final pricing.</p>
            <p className="mt-2 font-bold">Please choose a consultation package below.</p>
          </div>
        )}
        <div className="grid gap-4 max-w-xl mx-auto">
          {config.business.packages.filter(p => p.id !== '33333333-3333-3333-3333-333333333333').map((pkg) => {
            const isSelected = selectedPackage?.id === pkg.id;
            
            return (
              <button
                key={pkg.id}
                onClick={() => handleSelect(pkg)}
                className={`
                  p-5 rounded-2xl border text-left transition-all relative overflow-hidden group w-full
                  ${isSelected 
                    ? 'bg-primary/5 border-primary shadow-sm' 
                    : 'bg-white border-gray-200 hover:border-primary/50 hover:bg-gray-50'
                  }
                `}
              >
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h4 className={`font-bold text-lg mb-1 ${isSelected ? 'text-primary' : 'text-dark'}`}>
                      {pkg.name}
                    </h4>
                    <p className="text-sm text-text-muted">{pkg.tagline}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-dark text-lg">₹{pkg.price}</div>
                    {pkg.priceSuffix && <div className="text-xs text-text-light">{pkg.priceSuffix}</div>}
                  </div>
                </div>
                
                {isSelected && (
                  <div className="mt-4 pt-4 border-t border-primary/20 flex gap-2 justify-end">
                    <span className="text-xs font-bold text-primary flex items-center gap-1">
                      <i className="bi bi-check-circle-fill"></i> Selected
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex justify-between items-center border-t border-gray-100 pt-6">
        <button
          onClick={() => setCurrentStep(3)}
          className="text-text-light hover:text-dark font-medium transition-colors flex items-center gap-2"
        >
          <i className="bi bi-arrow-left"></i> Back
        </button>
        <button
          onClick={() => setCurrentStep(5)}
          disabled={!selectedPackage}
          className="px-8 py-3 bg-dark text-white rounded-full font-medium hover:bg-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg hover:shadow-xl"
        >
          Review Booking <i className="bi bi-arrow-right"></i>
        </button>
      </div>
    </motion.div>
  );
}
