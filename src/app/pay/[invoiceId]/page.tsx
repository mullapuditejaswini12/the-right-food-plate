import React from 'react';
import { notFound } from 'next/navigation';
import { DatabaseService } from '@/lib/services/DatabaseService';
import CashfreeCheckoutClient from './CashfreeCheckoutClient';

export default async function InvoicePaymentPage({ params }: { params: Promise<{ invoiceId: string }> }) {
  const { invoiceId } = await params;
  const invoice = await DatabaseService.invoices.findById(invoiceId);
  if (!invoice) return notFound();

  // If already paid, show success directly
  if (invoice.status === 'Paid') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-xl shadow-xl text-center max-w-md w-full border border-gray-100">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful</h2>
          <p className="text-gray-600 mb-8">Your payment has been received.</p>
          
          <div className="text-left space-y-4 bg-gray-50 p-6 rounded-lg mb-8">
            <div className="flex justify-between">
              <span className="text-gray-500">Invoice:</span>
              <span className="font-semibold text-gray-900">{invoice.invoiceNumber || invoice.id.substring(0, 8)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Amount Paid:</span>
              <span className="font-semibold text-gray-900">₹{invoice.finalTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Status:</span>
              <span className="font-semibold text-green-600 bg-green-50 px-2 py-1 rounded">Paid / Confirmed</span>
            </div>
          </div>
          <p className="text-sm text-gray-500">We&apos;ve sent your payment confirmation to your email.</p>
        </div>
      </div>
    );
  }

  const { createInvoicePaymentIntent } = await import('@/app/actions/booking');
  const paymentIntent = await createInvoicePaymentIntent(invoice.id);

  if (!paymentIntent.success || (!paymentIntent.paymentSessionId && !paymentIntent.alreadyPaid)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-xl shadow-sm text-center max-w-md">
          <h2 className="text-2xl font-bold text-red-600 mb-2">Payment Setup Error</h2>
          <p className="text-gray-600">{paymentIntent.error || 'We could not initialize your payment session. Please contact the clinic.'}</p>
        </div>
      </div>
    );
  }

  // Handle already paid on Cashfree but DB not updated yet (webhook delay/failure)
  if (paymentIntent.alreadyPaid && (paymentIntent as { orderId?: string }).orderId) {
    const { verifyInvoiceCashfreePaymentAction } = await import('@/app/actions/booking');
    const verifyRes = await verifyInvoiceCashfreePaymentAction((paymentIntent as { orderId?: string }).orderId as string);
    
    if (verifyRes.success) {
      // Successfully verified and fulfilled! We can show success.
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
          <div className="bg-white p-8 rounded-xl shadow-xl text-center max-w-md w-full border border-gray-100">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful</h2>
            <p className="text-gray-600 mb-8">Your payment has been received and verified.</p>
            
            <div className="text-left space-y-4 bg-gray-50 p-6 rounded-lg mb-8">
              <div className="flex justify-between">
                <span className="text-gray-500">Invoice:</span>
                <span className="font-semibold text-gray-900">{invoice.invoiceNumber || invoice.id.substring(0, 8)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Amount Paid:</span>
                <span className="font-semibold text-gray-900">₹{invoice.finalTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Status:</span>
                <span className="font-semibold text-green-600 bg-green-50 px-2 py-1 rounded">Paid / Confirmed</span>
              </div>
            </div>
            <p className="text-sm text-gray-500">We&apos;ve sent your payment confirmation to your email.</p>
          </div>
        </div>
      );
    } else {
      console.error(`Verification failed for order ${paymentIntent.orderId}:`, verifyRes.error);
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
          <div className="bg-white p-8 rounded-xl shadow-xl text-center max-w-md w-full border border-gray-100">
            <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Received — Finalizing</h2>
            <p className="text-gray-600">Your payment has been received and is currently processing. It will be confirmed shortly.</p>
          </div>
        </div>
      );
    }
  }

  const paymentSessionId = paymentIntent.paymentSessionId;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-xl overflow-hidden border border-gray-100">
        <div className="p-6 border-b border-gray-100 bg-teal-50">
          <h1 className="text-xl font-bold text-teal-900 text-center">Complete Your Payment</h1>
        </div>
        
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <span className="text-gray-600">Amount Due</span>
            <span className="text-2xl font-bold text-gray-900">₹{invoice.finalTotal.toLocaleString('en-IN')}</span>
          </div>
          
          <div className="flex justify-between items-center mb-6 pb-6 border-b border-gray-100">
            <span className="text-gray-600">Invoice Ref</span>
            <span className="font-medium text-gray-900">{invoice.invoiceNumber || invoice.id.substring(0, 8)}</span>
          </div>

          <CashfreeCheckoutClient paymentSessionId={paymentSessionId as string} orderId={(paymentIntent as { orderId?: string }).orderId as string} />
          
          <p className="text-xs text-center text-gray-400 mt-6">
            Secure payment powered by Cashfree
          </p>
        </div>
      </div>
    </div>
  );
}
