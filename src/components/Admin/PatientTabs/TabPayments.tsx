"use client";

import { useState } from "react";
import { Appointment, Patient } from "@/lib/db";
import { addManualPaymentAction, updatePaymentStatusAction } from "@/app/actions/booking";
import { motion, AnimatePresence } from "framer-motion";

export default function TabPayments({ patient, appointments, onUpdate }: { patient: Patient, appointments: Appointment[], onUpdate?: () => void }) {
  const [isAdding, setIsAdding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [packageName, setPackageName] = useState("");
  const [packagePrice, setPackagePrice] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!packageName || !packagePrice) return;
    
    setIsSubmitting(true);
    await addManualPaymentAction(patient.id, packageName, parseFloat(packagePrice));
    
    setIsAdding(false);
    setIsSubmitting(false);
    setPackageName("");
    setPackagePrice("");
    if (onUpdate) onUpdate();
  };

  const handleStatusChange = async (appointmentId: string, newStatus: 'Pending' | 'Paid' | 'Failed' | 'Refunded') => {
    setUpdatingId(appointmentId);
    await updatePaymentStatusAction(appointmentId, newStatus);
    if (onUpdate) onUpdate();
    setUpdatingId(null);
  };

  const payments = appointments.filter(a => a.packagePrice).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] flex items-center gap-2">
          <i className="bi bi-credit-card text-primary"></i> Payments & Invoices
        </h3>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsAdding(!isAdding)}
            className="px-4 py-2 bg-dark text-white rounded-xl text-sm font-semibold transition-colors flex items-center gap-2"
          >
            <i className={`bi ${isAdding ? 'bi-x-lg' : 'bi-plus-lg'}`}></i> {isAdding ? 'Cancel' : 'Add Payment'}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 overflow-hidden mb-6"
            onSubmit={handleSubmit}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Description / Package *</label>
                <input type="text" required value={packageName} onChange={e => setPackageName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-emerald-200 outline-none focus:border-emerald-500 text-sm" placeholder="e.g. Month 1 Renewal" />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase mb-1">Amount (₹) *</label>
                <input type="number" required min="1" value={packagePrice} onChange={e => setPackagePrice(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-emerald-200 outline-none focus:border-emerald-500 text-sm" placeholder="e.g. 1999" />
              </div>
            </div>
            <div className="flex justify-end">
              <button disabled={isSubmitting} type="submit" className="px-6 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-all disabled:opacity-50 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none">
                {isSubmitting ? 'Saving...' : 'Record Payment'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-emerald-50 rounded-2xl p-5 border border-emerald-100">
          <div className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider mb-1">Total Paid</div>
          <div className="text-2xl font-bold text-emerald-600">
            ₹{
              payments.filter(p => p.paymentStatus === 'Paid').reduce((acc, curr) => acc + (curr.packagePrice || 0), 0) -
              payments.filter(p => p.paymentStatus === 'Refunded').reduce((acc, curr) => acc + (curr.packagePrice || 0), 0)
            }
          </div>
        </div>
        <div className="bg-rose-50 rounded-2xl p-5 border border-rose-100">
          <div className="text-[10px] uppercase font-bold text-rose-800 tracking-wider mb-1">Outstanding</div>
          <div className="text-2xl font-bold text-rose-600">
            ₹{payments.filter(p => p.paymentStatus === 'Pending').reduce((acc, curr) => acc + (curr.packagePrice || 0), 0)}
          </div>
        </div>
        <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200">
          <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider mb-1">Total Invoices</div>
          <div className="text-2xl font-bold text-dark">{payments.length}</div>
        </div>
      </div>

      {payments.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 border border-dashed border-gray-200 rounded-2xl">
          <i className="bi bi-wallet2 text-4xl text-gray-300 mb-2 block"></i>
          <p className="text-text-muted font-medium">No payment records found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-gray-100 rounded-2xl">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-text-muted uppercase text-[10px] font-bold tracking-wider">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Invoice #</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {payments.map(p => (
                <tr key={p.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-4 text-text-muted">{new Date(p.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-4 font-mono font-bold text-dark">{p.invoiceNumber || '-'}</td>
                  <td className="px-4 py-4 text-dark font-medium">{p.packageName}</td>
                  <td className="px-4 py-4 font-bold text-dark">₹{p.packagePrice}</td>
                  <td className="px-4 py-4">
                    <select 
                      value={p.paymentStatus || 'Pending'}
                      onChange={(e) => handleStatusChange(p.id, e.target.value as 'Pending' | 'Paid' | 'Failed' | 'Refunded')}
                      disabled={updatingId === p.id}
                      className={`text-xs font-bold px-2 py-1 rounded outline-none cursor-pointer border
                        ${p.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          p.paymentStatus === 'Pending' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                          p.paymentStatus === 'Failed' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                          'bg-gray-50 text-gray-700 border-gray-200'}
                      `}
                    >
                      <option value="Paid">Paid</option>
                      <option value="Pending">Pending</option>
                      <option value="Failed">Failed</option>
                      <option value="Refunded">Refunded</option>
                    </select>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button className="text-primary hover:text-primary-dark transition-colors font-semibold text-xs flex items-center gap-1 justify-end w-full active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none">
                      <i className="bi bi-download"></i> PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
