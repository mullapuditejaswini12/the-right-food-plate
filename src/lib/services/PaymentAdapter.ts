import Razorpay from 'razorpay';
import { config } from '../config';

export class PaymentAdapter {
  
  private static getRazorpayInstance() {
    if (!config.payments.razorpayKeyId || !config.payments.razorpayKeySecret) {
      throw new Error("Razorpay credentials are not configured.");
    }
    return new Razorpay({
      key_id: config.payments.razorpayKeyId,
      key_secret: config.payments.razorpayKeySecret,
    });
  }

  /**
   * Generates a payment order using Razorpay's API.
   */
  static async createOrder(amount: number, currency: string = 'INR', reference: string) {
    const rzp = this.getRazorpayInstance();
    
    const options = {
      amount: Math.round(amount * 100), // Razorpay uses paise
      currency,
      receipt: reference,
    };
    
    const order = await rzp.orders.create(options);
    return order;
  }
}
