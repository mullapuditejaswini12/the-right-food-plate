/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect, useCallback } from "react";
import { Patient, Payment, Invoice } from "@/lib/db";
import {
  recordManualPaymentAction,
  fetchActivePlansAction,
  checkRecommendedEligibilityAction,
  fetchPatientPaymentsAction,
} from "@/app/actions/booking";
import { motion, AnimatePresence } from "framer-motion";

interface ActivePlan {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  price: number;
  currency: string;
  duration_label?: string;
  requires_initial_consultation: boolean;
  is_active: boolean;
}

interface PaymentResult {
  payment: {
    id: string;
    amount: number;
    currency: string;
    payment_method?: string;
    payment_status: string;
    paid_at?: string;
  };
  invoice: {
    id: string;
    invoiceNumber: string;
    finalTotal: number;
    status: string;
  };
  planName: string;
}

export default function TabPayments({
  patient,
  onUpdate,
}: {
  patient: Patient;
  appointments?: unknown[];
  onUpdate?: () => void;
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Plan dropdown state
  const [plans, setPlans] = useState<ActivePlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "upi" | "bank_transfer">("cash");
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const [isEligibleForRecommended, setIsEligibleForRecommended] = useState(false);
  const [plansLoading, setPlansLoading] = useState(false);

  // Success state
  const [paymentResult, setPaymentResult] = useState<PaymentResult | null>(null);

  // Actual payment/invoice records
  const [payments, setPayments] = useState<Payment[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // Load actual payment/invoice records
  const loadPaymentData = useCallback(async () => {
    setDataLoading(true);
    try {
      const data = await fetchPatientPaymentsAction(patient.id);
      setPayments(data.payments || []);
      setInvoices(data.invoices || []);
    } catch (e) {
      console.error("Failed to load payment data:", e);
    }
    setDataLoading(false);
  }, [patient.id]);

  useEffect(() => {
    loadPaymentData();
  }, [loadPaymentData]);

  // Load plans when form opens
  const openAddForm = async () => {
    setIsAdding(true);
    setPaymentResult(null);
    setSelectedPlanId("");
    setPaymentMethod("cash");
    setIdempotencyKey(crypto.randomUUID());
    setPlansLoading(true);

    try {
      const [activePlans, eligible] = await Promise.all([
        fetchActivePlansAction(),
        checkRecommendedEligibilityAction(patient.id),
      ]);
      setPlans(activePlans);
      setIsEligibleForRecommended(eligible);
    } catch (e) {
      console.error("Failed to load plans:", e);
    }
    setPlansLoading(false);
  };

  const selectedPlan = plans.find((p) => p.id === selectedPlanId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlanId || !paymentMethod || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await recordManualPaymentAction({
        patientId: patient.id,
        planId: selectedPlanId,
        paymentMethod,
        idempotencyKey,
      });

      if (result.success && result.payment && result.invoice) {
        setPaymentResult({
          payment: result.payment,
          invoice: result.invoice,
          planName: result.planName || selectedPlan?.name || "Consultation",
        });
        setIsAdding(false);
        await loadPaymentData();
        if (onUpdate) onUpdate();
      } else {
        alert(result.error || "Failed to record payment.");
      }
    } catch (err) {
      console.error("Payment error:", err);
      alert("An error occurred while recording the payment.");
    }
    setIsSubmitting(false);
  };

  // KPI calculations from actual payment/invoice records
  const totalPaid = payments
    .filter((p) => p.payment_status === "Paid")
    .reduce((acc, p) => acc + (p.amount || 0), 0);

  const totalRefunded = payments
    .filter((p) => p.payment_status === "Refunded")
    .reduce((acc, p) => acc + (p.amount || 0), 0);

  const outstanding = payments
    .filter((p) => p.payment_status === "Pending")
    .reduce((acc, p) => acc + (p.amount || 0), 0);

  const totalInvoices = invoices.length;

  // Method label helper
  const methodLabel = (m?: string) => {
    if (!m) return "-";
    if (m === "bank_transfer") return "Bank Transfer";
    return m.toUpperCase();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] flex items-center gap-2">
          <i className="bi bi-credit-card text-primary"></i> Payments & Invoices
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => {
              if (isAdding) {
                setIsAdding(false);
                setPaymentResult(null);
              } else {
                openAddForm();
              }
            }}
            className="px-4 py-2 bg-dark text-white rounded-xl text-sm font-semibold transition-colors flex items-center gap-2"
          >
            <i className={`bi ${isAdding ? "bi-x-lg" : "bi-plus-lg"}`}></i>{" "}
            {isAdding ? "Cancel" : "Record Payment"}
          </button>
        </div>
      </div>

      {/* Success State */}
      <AnimatePresence>
        {paymentResult && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-6 mb-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                <i className="bi bi-check-circle-fill text-emerald-600 text-2xl"></i>
              </div>
              <div>
                <h4 className="text-lg font-bold text-emerald-800">
                  Payment Recorded Successfully
                </h4>
                <p className="text-sm text-emerald-600">
                  {paymentResult.planName}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
              <div>
                <div className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider mb-1">
                  Amount
                </div>
                <div className="text-lg font-bold text-emerald-900">
                  ₹{paymentResult.payment.amount?.toLocaleString("en-IN")}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider mb-1">
                  Method
                </div>
                <div className="text-sm font-bold text-emerald-900">
                  {methodLabel(paymentResult.payment.payment_method)}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider mb-1">
                  Status
                </div>
                <div className="text-sm font-bold text-emerald-900">
                  {paymentResult.payment.payment_status}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider mb-1">
                  Invoice
                </div>
                <div className="text-sm font-bold text-emerald-900 font-mono">
                  {paymentResult.invoice.invoiceNumber}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setPaymentResult(null)}
                className="text-sm text-emerald-700 hover:text-emerald-900 font-medium transition-colors"
              >
                Dismiss
              </button>
              <div className="flex-1"></div>
              {paymentResult.invoice.id && (
                <>
                  <a
                    href={`/api/admin/invoices/${paymentResult.invoice.id}/pdf`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors flex items-center gap-2"
                  >
                    <i className="bi bi-file-earmark-pdf"></i> View Invoice
                  </a>
                  <a
                    href={`/api/admin/invoices/${paymentResult.invoice.id}/pdf?download=true`}
                    className="px-4 py-2 border border-emerald-300 text-emerald-700 rounded-xl text-sm font-semibold hover:bg-emerald-100 transition-colors flex items-center gap-2"
                  >
                    <i className="bi bi-download"></i> Download
                  </a>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Payment Form */}
      <AnimatePresence>
        {isAdding && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 overflow-hidden mb-6"
            onSubmit={handleSubmit}
          >
            {plansLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="w-6 h-6 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
                <span className="ml-3 text-sm text-emerald-700 font-medium">
                  Loading consultation plans...
                </span>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                  {/* Plan Dropdown */}
                  <div>
                    <label className="block text-xs font-bold text-text-muted uppercase mb-1">
                      Consultation Plan *
                    </label>
                    <select
                      required
                      value={selectedPlanId}
                      onChange={(e) => setSelectedPlanId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-emerald-200 outline-none focus:border-emerald-500 text-sm bg-white appearance-none cursor-pointer"
                    >
                      <option value="">Select plan...</option>
                      {plans.map((plan) => {
                        const isRecommended =
                          plan.requires_initial_consultation;
                        const isDisabled =
                          isRecommended && !isEligibleForRecommended;

                        return (
                          <option
                            key={plan.id}
                            value={plan.id}
                            disabled={isDisabled}
                          >
                            {plan.name}
                            {plan.requires_initial_consultation
                              ? " (Requires Basic Consultation)"
                              : ""}
                            {isDisabled ? " — Not eligible yet" : ""}
                            {" — ₹"}
                            {plan.price}
                            {plan.slug === "recommended-plan" ? "+" : ""}
                          </option>
                        );
                      })}
                    </select>
                    {selectedPlan?.requires_initial_consultation &&
                      !isEligibleForRecommended && (
                        <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                          <i className="bi bi-exclamation-circle"></i>
                          Patient must complete Basic Consultation first
                        </p>
                      )}
                  </div>

                  {/* Amount (Read-only) */}
                  <div>
                    <label className="block text-xs font-bold text-text-muted uppercase mb-1">
                      Amount
                    </label>
                    <div className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-100/50 text-sm font-bold text-dark">
                      {selectedPlan ? (
                        <>
                          ₹{selectedPlan.price.toLocaleString("en-IN")}
                          {selectedPlan.slug === "recommended-plan" && (
                            <span className="text-text-muted font-normal ml-1">
                              (starting)
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-text-muted font-normal">
                          Select a plan
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-text-muted mt-0.5">
                      Price set by master catalog
                    </p>
                  </div>

                  {/* Payment Method */}
                  <div>
                    <label className="block text-xs font-bold text-text-muted uppercase mb-1">
                      Payment Method *
                    </label>
                    <select
                      required
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(
                          e.target.value as "cash" | "upi" | "bank_transfer"
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl border border-emerald-200 outline-none focus:border-emerald-500 text-sm bg-white appearance-none cursor-pointer"
                    >
                      <option value="cash">Cash</option>
                      <option value="upi">UPI</option>
                      <option value="bank_transfer">Bank Transfer</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    disabled={isSubmitting || !selectedPlanId}
                    type="submit"
                    className="px-6 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-all disabled:opacity-50 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none flex items-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle"></i>
                        Record Payment
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </motion.form>
        )}
      </AnimatePresence>

      {/* KPI Cards — sourced from actual payment/invoice records */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-emerald-50 rounded-2xl p-5 border border-emerald-100">
          <div className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider mb-1">
            Total Paid
          </div>
          <div className="text-2xl font-bold text-emerald-600">
            {dataLoading ? (
              <span className="text-sm text-emerald-400">Loading...</span>
            ) : (
              `₹${(totalPaid - totalRefunded).toLocaleString("en-IN")}`
            )}
          </div>
        </div>
        <div className="bg-rose-50 rounded-2xl p-5 border border-rose-100">
          <div className="text-[10px] uppercase font-bold text-rose-800 tracking-wider mb-1">
            Outstanding
          </div>
          <div className="text-2xl font-bold text-rose-600">
            {dataLoading ? (
              <span className="text-sm text-rose-400">Loading...</span>
            ) : (
              `₹${outstanding.toLocaleString("en-IN")}`
            )}
          </div>
        </div>
        <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200">
          <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider mb-1">
            Total Invoices
          </div>
          <div className="text-2xl font-bold text-dark">
            {dataLoading ? (
              <span className="text-sm text-gray-400">Loading...</span>
            ) : (
              totalInvoices
            )}
          </div>
        </div>
      </div>

      {/* Payment History Table */}
      {dataLoading ? (
        <div className="text-center py-12 bg-gray-50 border border-dashed border-gray-200 rounded-2xl">
          <div className="w-6 h-6 border-2 border-gray-300 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-text-muted font-medium text-sm">
            Loading payment records...
          </p>
        </div>
      ) : payments.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 border border-dashed border-gray-200 rounded-2xl">
          <i className="bi bi-wallet2 text-4xl text-gray-300 mb-2 block"></i>
          <p className="text-text-muted font-medium">
            No payment records found.
          </p>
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
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {payments.map((p) => {
                // Find matching invoice
                const inv = invoices.find((i) => i.paymentId === p.id);
                // Find plan name from gateway_order_id (stores planId for manual payments)
                const planInfo = plans.find(
                  (pl) => pl.id === p.gateway_order_id
                );

                return (
                  <tr key={p.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-4 text-text-muted">
                      {p.paid_at
                        ? new Date(p.paid_at).toLocaleDateString("en-IN")
                        : new Date(p.created_at).toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-4 py-4 font-mono font-bold text-dark">
                      {inv?.invoiceNumber || "-"}
                    </td>
                    <td className="px-4 py-4 text-dark font-medium">
                      {planInfo?.name ||
                        (p.gateway === "manual" ? "Manual Payment" : "Payment")}
                    </td>
                    <td className="px-4 py-4 font-bold text-dark">
                      ₹{p.amount?.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-4 text-text-muted">
                      {methodLabel(p.payment_method)}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`text-xs font-bold px-2 py-1 rounded border ${
                          p.payment_status === "Paid"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : p.payment_status === "Pending"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : p.payment_status === "Failed"
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-gray-50 text-gray-700 border-gray-200"
                        }`}
                      >
                        {p.payment_status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      {inv?.id && (
                        <a
                          href={`/api/admin/invoices/${inv.id}/pdf`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-dark rounded-lg transition-colors inline-flex items-center gap-1.5"
                          title="View Invoice PDF"
                        >
                          <i className="bi bi-file-earmark-pdf"></i> View
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
