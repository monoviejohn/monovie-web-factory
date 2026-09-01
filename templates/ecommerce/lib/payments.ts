import type { CartLine } from "./types";

/**
 * Checkout is intentionally not wired to a live payment API in this
 * starter — that requires a real merchant account and secret keys that
 * don't belong in a template. This module defines the contract the rest
 * of the app (the cart page) calls, so wiring a real provider later is a
 * matter of filling in the two functions below rather than restructuring
 * the checkout flow.
 *
 * To go live:
 * 1. Pick a provider — Paystack and Flutterwave are the common choice for
 *    NGN-priced storefronts; Stripe if you need multi-currency.
 * 2. Add the provider's secret key to `.env.local` (never commit it).
 * 3. Implement `createCheckoutSession` using that provider's server-side
 *    SDK, called from a Next.js Route Handler (app/api/checkout/route.ts)
 *    — never call a provider's secret-key API from the client.
 * 4. Point the "Checkout" button in app/cart/page.tsx at that route.
 */

export type PaymentProvider = "paystack" | "flutterwave" | "stripe";

export interface CheckoutSession {
  provider: PaymentProvider;
  redirectUrl: string;
}

export async function createCheckoutSession(
  lines: CartLine[],
  provider: PaymentProvider = "paystack"
): Promise<CheckoutSession> {
  throw new Error(
    `createCheckoutSession() is a placeholder for the "${provider}" provider. ` +
      "Implement this in a server-side Route Handler once you have live API keys — see the comment at the top of lib/payments.ts."
  );
}
