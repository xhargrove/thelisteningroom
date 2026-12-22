import Stripe from "stripe";

let cached: Stripe | null = null;

/** Server-only Stripe client. Never import from client components. */
export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    throw new Error("Merch checkout is not configured (missing STRIPE_SECRET_KEY).");
  }
  if (!cached) {
    cached = new Stripe(key);
  }
  return cached;
}

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

export function getStripeWebhookSecret(): string {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    throw new Error("Missing STRIPE_WEBHOOK_SECRET.");
  }
  return secret;
}

/**
 * Stripe Tax. Turn on only after Stripe Tax is activated in the Dashboard (head office address +
 * registrations). Otherwise Checkout Session creation fails.
 */
export function isStripeTaxEnabled(): boolean {
  return process.env.STRIPE_TAX_ENABLED?.trim().toLowerCase() === "true";
}

/** Flat US shipping rate in cents (default $6.00). */
export function getShippingFlatCents(): number {
  const raw = Number(process.env.MERCH_SHIPPING_FLAT_CENTS);
  return Number.isFinite(raw) && raw >= 0 ? Math.round(raw) : 600;
}

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://thelisteningroomatl.com").replace(
    /\/$/,
    "",
  );
}
