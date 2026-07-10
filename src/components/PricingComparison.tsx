"use client";

import { motion } from "framer-motion";

const features = [
  { name: "Online Consultation", p1: true, p2: true, p3: true, p4: true },
  { name: "Health Assessment", p1: true, p2: true, p3: true, p4: true },
  { name: "Customized Diet Plan", p1: false, p2: true, p3: true, p4: true },
  { name: "Weekly Progress Review", p1: false, p2: true, p3: false, p4: true },
  { name: "WhatsApp Guidance", p1: false, p2: true, p3: false, p4: true },
  { name: "Diet Modifications", p1: false, p2: "Weekly", p3: false, p4: "Unlimited" },
  { name: "Duration", p1: "1 Session", p2: "1 Week Coaching", p3: "1 Week Support", p4: "4 Weeks Coaching" },
  { name: "Priority Support", p1: false, p2: false, p3: false, p4: true },
];

export default function PricingComparison() {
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
          className="overflow-x-auto pb-6"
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
      </div>
    </section>
  );
}
