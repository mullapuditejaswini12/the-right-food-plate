import { config } from '../config';

export class PaymentAdapter {

  private static getHeaders() {
    if (!config.payments.cashfreeAppId || !config.payments.cashfreeSecretKey) {
      throw new Error("Cashfree credentials are not configured.");
    }
    return {
      'x-client-id': config.payments.cashfreeAppId,
      'x-client-secret': config.payments.cashfreeSecretKey,
      'x-api-version': '2023-08-01',
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
  }

  private static getBaseUrl() {
    return config.payments.cashfreeEnvironment === 'production'
      ? 'https://api.cashfree.com/pg'
      : 'https://sandbox.cashfree.com/pg';
  }

  /**
   * Generates a payment order using Cashfree's API.
   * customerDetails requires { customer_id, customer_phone, customer_email, customer_name }
   */
  static async createOrder(amount: number, currency: string = 'INR', reference: string, customerDetails: Record<string, string>, appointmentId?: string, invoiceId?: string, recommendationId?: string) {
    const url = `${this.getBaseUrl()}/orders`;
    const payload = {
      order_amount: amount,
      order_currency: currency,
      order_id: reference,
      customer_details: {
        customer_id: customerDetails.id || 'CUST_DEFAULT',
        customer_phone: customerDetails.phone || '9999999999',
        customer_email: customerDetails.email || 'guest@example.com',
        customer_name: customerDetails.name || 'Guest User'
      },
      order_meta: {
        return_url: `${config.app.url}/api/webhooks/cashfree/return?order_id={order_id}`
      },
      order_tags: {
        appointment_id: appointmentId || '',
        invoice_id: invoiceId || '',
        recommendation_id: recommendationId || ''
      }
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to create Cashfree order: ${errorText}`);
    }

    const order = await response.json();
    return order;
  }

  /**
   * Retrieve order details from Cashfree to verify payment status on the server.
   */
  static async getOrder(orderId: string) {
    const url = `${this.getBaseUrl()}/orders/${orderId}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders()
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch Cashfree order: ${errorText}`);
    }

    return await response.json();
  }

  /**
   * Fetch all payments for an order to check if any successful payment exists.
   */
  static async getOrderPayments(orderId: string) {
    const url = `${this.getBaseUrl()}/orders/${orderId}/payments`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders()
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch Cashfree order payments: ${errorText}`);
    }

    return await response.json();
  }
}

