import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { config } from '@/lib/config';
import { DatabaseService } from '@/lib/services/DatabaseService';
import { BookingService } from '@/lib/services/BookingService';

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const headers = req.headers;
    const signature = headers.get('x-webhook-signature');
    const timestamp = headers.get('x-webhook-timestamp');

    if (!signature || !timestamp) {
      return NextResponse.json({ error: 'Missing webhook headers' }, { status: 400 });
    }

    const secret = config.payments.cashfreeSecretKey;
    if (!secret) {
      console.error("[Cashfree Webhook] Server not configured.");
      return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
    }

    // Cashfree verification: base64(hmac_sha256(timestamp + rawBody, secret))
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(timestamp + rawBody);
    const expectedSignature = hmac.digest('base64');

    if (expectedSignature !== signature) {
      console.error("[Cashfree Webhook] Signature mismatch!");
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    // Now safe to parse
    const payload = JSON.parse(rawBody);

    // We only care about successful payment events
    if (payload.type !== 'PAYMENT_SUCCESS_WEBHOOK') {
      return NextResponse.json({ received: true, ignored: true });
    }

    const data = payload.data;
    if (!data || !data.order || !data.payment) {
      return NextResponse.json({ error: 'Malformed webhook data' }, { status: 400 });
    }

    const orderId = data.order.order_id;
    const cfPaymentId = data.payment.cf_payment_id;
    const paymentStatus = data.payment.payment_status;
    const paymentAmount = data.payment.payment_amount;
    const paymentCurrency = data.payment.payment_currency;

    if (paymentStatus !== 'SUCCESS') {
      return NextResponse.json({ received: true, ignored: true });
    }

    // 1. Determine if this is an Appointment-bound or Standalone Invoice payment
    const appointmentId = data.order.order_tags?.appointment_id;
    const invoiceId = data.order.order_tags?.invoice_id;

    // Standalone Invoice Flow
    if (invoiceId && !appointmentId) {
      const invoices = await DatabaseService.invoices.findAll();
      const invoice = invoices.find(i => i.id === invoiceId);

      if (!invoice) {
        console.error(`[Cashfree Webhook] No invoice found for order ${orderId}, invoiceId ${invoiceId}`);
        return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
      }

      if (paymentAmount !== invoice.finalTotal) {
        console.error(`[Cashfree Webhook] Amount mismatch for invoice ${invoiceId}`);
        return NextResponse.json({ error: 'Amount mismatch' }, { status: 400 });
      }

      if (paymentCurrency !== 'INR') {
        return NextResponse.json({ error: 'Currency mismatch' }, { status: 400 });
      }

      if (invoice.status === 'Paid') {
        return NextResponse.json({ received: true, already_paid: true });
      }

      const recommendationId = data.order.order_tags?.recommendation_id;

      const paymentData = {
        gatewayTransactionId: String(cfPaymentId),
        gatewayOrderId: String(orderId),
        amount: invoice.finalTotal || 0,
        currency: 'INR',
        patientId: invoice.patientId,
        recommendationId
      };

      await BookingService.fulfillInvoicePayment(invoice.id, paymentData);
      return NextResponse.json({ success: true });
    }

    // Appointment-bound Flow
    const appointments = await DatabaseService.appointments.listAll();

    let appointment = null;
    if (appointmentId) {
      appointment = appointments.find(a => a.id === appointmentId);
    }

    // Fallback to bookingReference if tags are missing
    if (!appointment) {
      appointment = appointments.find(a => a.bookingReference === orderId);
    }

    if (!appointment) {
      console.error(`[Cashfree Webhook] No appointment found for order ${orderId}`);
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    }

    // 2. Validate Amount and Currency
    if (paymentAmount !== appointment.packagePrice) {
      console.error(`[Cashfree Webhook] Amount mismatch for order ${orderId}`);
      return NextResponse.json({ error: 'Amount mismatch' }, { status: 400 });
    }

    if (paymentCurrency !== 'INR') {
      console.error(`[Cashfree Webhook] Currency mismatch for order ${orderId}`);
      return NextResponse.json({ error: 'Currency mismatch' }, { status: 400 });
    }

    // 3. Check Idempotency
    if (appointment.paymentStatus === 'Paid') {
      return NextResponse.json({ received: true, already_paid: true });
    }

    // 4. Fulfill Payment safely
    const paymentData = {
      gatewayTransactionId: String(cfPaymentId),
      gatewayOrderId: String(orderId),
      amount: appointment.packagePrice || 0,
      currency: 'INR',
      patientId: appointment.patientId
    };

    await BookingService.fulfillVerifiedPayment(appointment.id, paymentData);

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error("[Cashfree Webhook] Unhandled Error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
