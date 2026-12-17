"use client";

import { motion } from "framer-motion";
import { config } from "@/lib/config";
import { useEnquiry } from "./Enquiry/EnquiryContext";

export default function Pricing() {
  const { setIsOpen } = useEnquiry();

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
            Choose the level of guidance and support that best fits your lifestyle and goals. Send us an enquiry to get started.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-8">
          {config.business.packages.map((pkg, index) => {
            const isPopular = pkg.id === '44444444-4444-4444-4444-444444444444';
            return (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className={`relative bg-white rounded-3xl p-6 sm:p-8 flex flex-col h-full shadow-lg transition-all duration-300 hover:-translate-y-2 border
                  ${isPopular
                    ? 'border-primary ring-4 ring-primary/10 hover:shadow-2xl'
                    : 'border-gray-100 hover:shadow-2xl hover:border-gray-200'
                  }`}
              >
                {pkg.badge && (
                  <div className={`absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm whitespace-nowrap ${isPopular ? 'bg-primary text-white' : 'bg-dark text-white'}`}>
                    {pkg.badge}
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
                  onClick={() => setIsOpen(true)}
                  className={`w-full py-4 rounded-2xl font-bold transition-all mt-auto ${
                    isPopular
                      ? 'bg-primary text-white shadow-lg shadow-primary/30 hover:bg-primary-dark hover:shadow-xl'
                      : 'bg-gray-50 text-dark border border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                  }`}
                >
                  Make an Enquiry
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
