"use server";

import type Stripe from "stripe";
import {
  getShippingFlatCents,
  getSiteUrl,
  getStripe,
  isStripeConfigured,
  isStripeTaxEnabled,
} from "@/lib/stripe/client";
import { hasSupabasePublicConfig } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type CheckoutItemInput = { variantId: string; qty: number };
export type CheckoutResult = { ok: true; url: string } | { ok: false; error: string };

const MAX_LINES = 10;
const MAX_QTY = 10;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function createCheckoutSession(
  rawItems: CheckoutItemInput[],
  fulfillment: "ship" | "pickup",
): Promise<CheckoutResult> {
  if (!isStripeConfigured() || !hasSupabasePublicConfig()) {
    return { ok: false, error: "Checkout isn't available yet. Please try again soon." };
  }
  if (fulfillment !== "ship" && fulfillment !== "pickup") {
    return { ok: false, error: "Choose shipping or event pickup." };
  }
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { ok: false, error: "Your cart is empty." };
  }
  if (rawItems.length > MAX_LINES) {
    return { ok: false, error: `Please keep carts to ${MAX_LINES} items or fewer.` };
  }

  // Validate + merge duplicates.
  const qtyByVariant = new Map<string, number>();
  for (const item of rawItems) {
    const qty = Number(item?.qty);
    if (
      !item ||
      typeof item.variantId !== "string" ||
      !UUID_RE.test(item.variantId) ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > MAX_QTY
    ) {
      return { ok: false, error: "Something in your cart is invalid. Please refresh and try again." };
    }
    qtyByVariant.set(item.variantId, Math.min(MAX_QTY, (qtyByVariant.get(item.variantId) ?? 0) + qty));
  }

  const supabase = await createSupabaseServerClient();
  const variantIds = [...qtyByVariant.keys()];

  const { data: variants, error: variantError } = await supabase
    .from("product_variants")
    .select("id, product_id, label, stock_quantity")
    .in("id", variantIds);
  if (variantError || !variants || variants.length !== variantIds.length) {
    return { ok: false, error: "Some items in your cart are no longer available." };
  }

  const productIds = [...new Set(variants.map((v) => v.product_id))];
  const { data: products, error: productError } = await supabase
    .from("products")
    .select("id, name, price_cents, currency, image_urls, active")
    .in("id", productIds)
    .eq("active", true);
  if (productError || !products || products.length !== productIds.length) {
    return { ok: false, error: "Some items in your cart are no longer available." };
  }

  const taxOn = isStripeTaxEnabled();
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  const metaParts: string[] = [];
  const currency = products[0].currency.toLowerCase();

  for (const variant of variants) {
    const product = products.find((p) => p.id === variant.product_id);
    if (!product) return { ok: false, error: "Some items in your cart are no longer available." };
    if (product.currency.toLowerCase() !== currency) {
      return { ok: false, error: "Mixed-currency carts aren't supported." };
    }
    const qty = qtyByVariant.get(variant.id) ?? 0;
    if (variant.stock_quantity !== null && variant.stock_quantity < qty) {
      const left = Math.max(0, variant.stock_quantity);
      return {
        ok: false,
        error:
          left === 0
            ? `${product.name} (${variant.label}) just sold out.`
            : `Only ${left} left of ${product.name} (${variant.label}).`,
      };
    }

    const images = Array.isArray(product.image_urls)
      ? (product.image_urls as unknown[]).filter(
          (u): u is string => typeof u === "string" && /^https:\/\//i.test(u),
        )
      : [];

    lineItems.push({
      quantity: qty,
      price_data: {
        currency,
        unit_amount: product.price_cents,
        // Prices are pre-tax; Stripe Tax adds sales tax on top at checkout.
        ...(taxOn ? { tax_behavior: "exclusive" as const } : {}),
        product_data: {
          name: `${product.name} — ${variant.label}`,
          ...(images[0] ? { images: [images[0]] } : {}),
          // General - Tangible Goods. Swap for a more specific code (e.g. clothing) if desired.
          ...(taxOn ? { tax_code: "txcd_99999999" } : {}),
        },
      },
    });
    metaParts.push(`${variant.id}:${qty}`);
  }

  const site = getSiteUrl();
  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    line_items: lineItems,
    success_url: `${site}/merch/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${site}/merch/cart`,
    ui_mode: "hosted_page",
    origin_context: "web",
    integration_identifier: "hosted_web_0001",
    ...(taxOn ? { automatic_tax: { enabled: true } } : {}),
    metadata: {
      fulfillment,
      items: metaParts.join(","),
    },
    ...(fulfillment === "ship"
      ? {
          shipping_address_collection: { allowed_countries: ["US"] },
          shipping_options: [
            {
              shipping_rate_data: {
                type: "fixed_amount",
                display_name: "Standard shipping (US)",
                fixed_amount: { amount: getShippingFlatCents(), currency },
                ...(taxOn
                  ? { tax_behavior: "exclusive" as const, tax_code: "txcd_92010001" } // Shipping
                  : {}),
              },
            },
          ],
        }
      : {
          // No shipping address for pickup, so Stripe Tax needs a billing address to place the sale.
          ...(taxOn ? { billing_address_collection: "required" as const } : {}),
          custom_text: {
            submit: {
              message:
                "Event pickup: no shipping. We'll email you where and when to collect your order at an upcoming Listening Xperience event.",
            },
          },
        }),
  };

  try {
    const session = await getStripe().checkout.sessions.create(params);
    if (!session.url) {
      return { ok: false, error: "Could not start checkout. Please try again." };
    }
    return { ok: true, url: session.url };
  } catch (error) {
    console.error("[merch] checkout session create failed", error);
    return { ok: false, error: "Could not start checkout. Please try again." };
  }
}
