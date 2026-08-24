import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { DatabaseService } from '@/lib/services/DatabaseService';
import { BookingService } from '@/lib/services/BookingService';

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature');
    
    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
    }

    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error('Webhook secret not configured');
      return NextResponse.json({ error: 'Server misconfiguration' }, { status: 500 });
    }

    // Verify webhook signature
    const hmac = crypto.createHmac('sha256', webhookSecret);
    hmac.update(rawBody);
    const expectedSignature = hmac.digest('hex');

    // Use timing-safe equality check
    let isValid = false;
    try {
      isValid = crypto.timingSafeEqual(
        Buffer.from(expectedSignature),
        Buffer.from(signature)
      );
    } catch (e) {
      // Buffer length mismatch throws an error in timingSafeEqual
      isValid = false;
    }

    if (!isValid) {
      console.error('Invalid webhook signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Process valid payload
    const payload = JSON.parse(rawBody);
    
    // We only care about successful payment capture/authorization
    if (payload.event === 'payment.captured' || payload.event === 'payment.authorized') {
      const paymentData = payload.payload.payment.entity;
      const razorpayOrderId = paymentData.order_id;
      const razorpayPaymentId = paymentData.id;
      const amount = paymentData.amount / 100; // Convert paise to INR
      const currency = paymentData.currency;

      if (!razorpayOrderId) {
        return NextResponse.json({ error: 'Missing order_id in payload' }, { status: 400 });
      }

      // Find appointment by trusted order id
      const appointments = await DatabaseService.appointments.listAll();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const appointment = appointments.find((a: any) => a.bookingReference === razorpayOrderId);

      if (!appointment) {
        console.error('Appointment not found for webhook order_id:', razorpayOrderId);
        return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
      }

      // Verify amount matches server-side price (if packagePrice is configured)
      if (appointment.packagePrice && appointment.packagePrice !== amount) {
        console.error(`Amount mismatch. Expected: ${appointment.packagePrice}, Got: ${amount}`);
        return NextResponse.json({ error: 'Amount mismatch' }, { status: 400 });
      }

      // Pass verified payment data to idempotent fulfillment method
      const fulfillmentData = {
        razorpayPaymentId,
        razorpayOrderId,
        amount,
        currency
      };

      const result = await BookingService.fulfillVerifiedPayment(appointment.id, fulfillmentData);
      
      if (!result.success) {
        console.error('Webhook fulfillment failed:', result.error);
        return NextResponse.json({ error: 'Fulfillment failed' }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
