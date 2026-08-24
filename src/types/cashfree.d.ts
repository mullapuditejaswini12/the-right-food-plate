declare module '@cashfreepayments/cashfree-js' {
  export interface Cashfree {
    checkout(options: { paymentSessionId: string, returnUrl?: string }): Promise<{ paymentDetails?: unknown, error?: { message: string }, redirect?: boolean }>;
  }
  export function load(config: Record<string, unknown>): Promise<Cashfree>;
}
