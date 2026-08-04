// No external dependencies for ID generation

export class PaymentAdapter {
  
  /**
   * Generates a mock payment order matching Razorpay's API shape.
   * In a real implementation, this calls Razorpay Orders API.
   */
  static async createMockOrder(amount: number, currency: string = 'INR', reference: string) {
    await new Promise(res => setTimeout(res, 500)); // Network delay simulation
    return {
      id: `order_mock_${crypto.randomUUID().substring(0, 8)}`,
      amount: amount * 100, // Razorpay uses paise
      currency,
      receipt: reference,
      status: 'created'
    };
  }

  /**
   * Simulates the frontend checkout interaction.
   */
  static async mockCheckout(orderId: string) {
    // Artificial delay for UX
    await new Promise(res => setTimeout(res, 2000));
    return {
      paymentId: `pay_mock_${crypto.randomUUID().substring(0, 8)}`,
      orderId,
      signature: 'mock_signature_valid',
      status: 'SUCCESS'
    };
  }
  
  /**
   * Simulates user cancelling payment mid-checkout.
   */
  static async cancelMockOrder() {
    await new Promise(res => setTimeout(res, 300));
    return {
      status: 'FAILED',
      reason: 'User cancelled'
    };
  }

}
