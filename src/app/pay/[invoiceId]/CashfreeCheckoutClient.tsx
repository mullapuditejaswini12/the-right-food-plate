'use client';

import React, { useState } from 'react';
import { load } from '@cashfreepayments/cashfree-js';

import { verifyInvoiceCashfreePaymentAction } from '@/app/actions/booking';

export default function CashfreeCheckoutClient({ paymentSessionId, orderId }: { paymentSessionId: string, orderId: string }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePayment = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      const cashfree = await load({
        mode: "sandbox" // Note: match environment in production
      });

      const checkoutOptions = {
        paymentSessionId: paymentSessionId,
        redirectTarget: '_modal'
      };

      cashfree.checkout(checkoutOptions).then((result: unknown) => {
        const res = result as { error?: { message?: string }, redirect?: boolean, paymentDetails?: unknown };
        if (res.error) {
          setIsSubmitting(false);
          setError(`Payment incomplete: ${res.error.message || 'User closed the popup'}`);
          return;
        }

        if (res.redirect) {
          setIsSubmitting(false);
          return;
        }

        if (res.paymentDetails) {
          // Success! Try to verify synchronously on the server before reloading.
          verifyInvoiceCashfreePaymentAction(orderId).then((verifyRes) => {
            if (!verifyRes.success) {
              console.error("Synchronous verification failed:", verifyRes.error);
            }
            // Always reload the page so the server can render the final state.
            window.location.reload();
          }).catch(err => {
            console.error("Verification error:", err);
            window.location.reload();
          });
        }
      });
    } catch (e: unknown) {
      console.error(e);
      setError("An unexpected error occurred during checkout.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col items-center">
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm w-full mb-4 border border-red-100">
          <strong>Error: </strong> {error}
        </div>
      )}
      <button
        onClick={handlePayment}
        disabled={isSubmitting}
        className="w-full bg-teal-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-teal-700 transition-colors shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
           <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Processing...</>
        ) : (
           <>Pay Now</>
        )}
      </button>
    </div>
  );
}
