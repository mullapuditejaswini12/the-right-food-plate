/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const features = [
  { name: "Online Consultation", desc: "1-on-1 expert consult", icon: "bi-camera-video", p1: true, p2: true, p3: true, p4: true },
  { name: "Health Assessment", desc: "Complete health evaluation", icon: "bi-clipboard2-data", p1: true, p2: true, p3: true, p4: true },
  { name: "Custom Diet Plan", desc: "Goal-specific plan", icon: "bi-journal-check", p1: false, p2: true, p3: true, p4: true },
  { name: "Progress Review", desc: "Track your improvement", icon: "bi-graph-up-arrow", p1: false, p2: true, p3: false, p4: true },
  { name: "WhatsApp Support", desc: "Direct chat support", icon: "bi-whatsapp", p1: false, p2: true, p3: false, p4: true },
  { name: "Diet Adjustments", desc: "As required", icon: "bi-arrow-repeat", p1: false, p2: "Weekly", p3: false, p4: "Unlimited" },
  { name: "Duration", desc: "Program validity", icon: "bi-calendar3", p1: "1 Session", p2: "1 Wk Coaching", p3: "1 Wk Support", p4: "4 Wks Coaching" },
  { name: "Priority Support", desc: "Faster response", icon: "bi-star", p1: false, p2: false, p3: false, p4: true },
];

export default function PricingComparison() {
  const [mobileActivePlan, setMobileActivePlan] = useState<'p1'|'p2'|'p3'|'p4'>('p4');

  return (
    <section className="py-16 bg-white border-t border-gray-100">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold font-[var(--font-heading)] text-dark mb-4">
            Compare Packages
          </h2>
          <p className="text-text-light">
            A detailed breakdown of what&apos;s included in each plan.
          </p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="hidden md:block overflow-x-auto pb-6"
        >
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr>
                <th className="p-4 border-b-2 border-gray-100 bg-white sticky left-0 z-10 w-1/3 text-text-muted font-bold uppercase tracking-wider text-sm">
                  Features
                </th>
                <th className="p-4 border-b-2 border-gray-100 font-bold text-center w-1/6">
                  Basic<br/>Consultation
                </th>
                <th className="p-4 border-b-2 border-gray-100 font-bold text-center w-1/6">
                  Weekly<br/>Program
                </th>
                <th className="p-4 border-b-2 border-gray-100 font-bold text-center w-1/6">
                  Diet<br/>Plan
                </th>
                <th className="p-4 border-b-2 border-primary bg-primary/5 text-primary font-bold text-center w-1/6 rounded-t-xl">
                  Monthly<br/>Transformation
                </th>
              </tr>
            </thead>
            <tbody>
              {features.map((feature, idx) => (
                <tr key={idx} className="hover:bg-gray-50 transition-colors border-b border-gray-100 group">
                  <td className="p-4 text-dark font-medium sticky left-0 bg-white group-hover:bg-gray-50 transition-colors">
                    {feature.name}
                  </td>
                  
                  {/* P1 */}
                  <td className="p-4 text-center">
                    {feature.p1 === true ? <i className="bi bi-check text-2xl text-green-500"></i> : 
                     feature.p1 === false ? <span className="text-gray-300">—</span> : 
                     <span className="text-sm font-medium text-dark">{feature.p1}</span>}
                  </td>
                  
                  {/* P2 */}
                  <td className="p-4 text-center border-l border-gray-50">
                    {feature.p2 === true ? <i className="bi bi-check text-2xl text-green-500"></i> : 
                     feature.p2 === false ? <span className="text-gray-300">—</span> : 
                     <span className="text-sm font-medium text-dark">{feature.p2}</span>}
                  </td>
                  
                  {/* P3 */}
                  <td className="p-4 text-center border-l border-gray-50">
                    {feature.p3 === true ? <i className="bi bi-check text-2xl text-green-500"></i> : 
                     feature.p3 === false ? <span className="text-gray-300">—</span> : 
                     <span className="text-sm font-medium text-dark">{feature.p3}</span>}
                  </td>
                  
                  {/* P4 */}
                  <td className="p-4 text-center bg-primary/5 border-l-2 border-r-2 border-primary/20 group-hover:bg-primary/10 transition-colors">
                    {feature.p4 === true ? <i className="bi bi-check text-2xl text-primary font-bold"></i> : 
                     feature.p4 === false ? <span className="text-gray-300">—</span> : 
                     <span className="text-sm font-bold text-primary">{feature.p4}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="p-4"></td>
                <td className="p-4 text-center text-xs text-text-muted">Best for single check-ins</td>
                <td className="p-4 text-center text-xs text-text-muted border-l border-gray-50">Best for accountability</td>
                <td className="p-4 text-center text-xs text-text-muted border-l border-gray-50">Best for short term</td>
                <td className="p-4 text-center text-xs font-bold text-primary bg-primary/5 border-l-2 border-r-2 border-b-2 border-primary/20 rounded-b-xl">Most Comprehensive</td>
              </tr>
            </tfoot>
          </table>
        </motion.div>

        {/* Mobile Layout */}
        <div className="block md:hidden">
          {/* Sticky Tab Selector */}
          <div className="sticky top-[72px] z-20 bg-white/90 backdrop-blur-md pt-2 pb-4 -mx-4 px-4 border-b border-gray-100 mb-6">
            <div className="flex overflow-x-auto gap-2 no-scrollbar pb-1">
              {[
                { id: 'p1', name: 'Basic' },
                { id: 'p2', name: 'Weekly' },
                { id: 'p3', name: 'Diet Plan' },
                { id: 'p4', name: 'Monthly' }
              ].map(plan => (
                <button 
                  key={plan.id}
                  onClick={() => setMobileActivePlan(plan.id as any)}
                  className={`px-5 py-2.5 rounded-full whitespace-nowrap text-sm font-bold transition-all active:scale-[0.97] outline-none focus-visible:ring-2 focus-visible:ring-primary/50 shrink-0 ${
                    mobileActivePlan === plan.id 
                      ? 'bg-dark text-white shadow-md' 
                      : 'bg-gray-100 text-text-muted hover:bg-gray-200'
                  }`}
                  aria-pressed={mobileActivePlan === plan.id}
                  aria-label={`View ${plan.name} features`}
                >
                  {plan.name}
                </button>
              ))}
            </div>
          </div>
          
          {/* Feature List */}
          <div className="space-y-3">
            {features.map((feature, idx) => {
              const val = feature[mobileActivePlan];
              let displayVal;
              let valColor = "text-text-muted";
              
              if (val === true) {
                displayVal = <><i className="bi bi-check-lg mr-1 text-base"></i>Included</>;
                valColor = "text-emerald-600";
              } else if (val === false) {
                displayVal = "—";
                valColor = "text-gray-300 font-normal";
              } else {
                displayVal = val;
                valColor = "text-primary";
              }

              return (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4 hover:-translate-y-1 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#E8F5EE] text-primary flex items-center justify-center shrink-0">
                      <i className={`bi ${feature.icon} text-lg`}></i>
                    </div>
                    <div>
                      <div className="text-sm font-bold text-dark leading-tight">{feature.name}</div>
                      <div className="text-xs text-text-muted mt-0.5">{feature.desc}</div>
                    </div>
                  </div>
                  
                  <AnimatePresence mode="wait">
                    <motion.div 
                      key={mobileActivePlan}
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 5 }}
                      transition={{ duration: 0.15 }}
                      className={`text-sm font-bold text-left sm:text-right shrink-0 pl-13 sm:pl-0 ${valColor}`}
                    >
                      {displayVal}
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
