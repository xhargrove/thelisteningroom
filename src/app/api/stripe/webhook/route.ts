import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe, getStripeWebhookSecret } from "@/lib/stripe/client";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ParsedItem = { variantId: string; qty: number };

function parseItems(raw: string | undefined): ParsedItem[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((part) => {
      const [variantId, qtyRaw] = part.split(":");
      const qty = Number(qtyRaw);
      return { variantId: variantId?.trim() ?? "", qty };
    })
    .filter((i) => i.variantId && Number.isInteger(i.qty) && i.qty > 0);
}

async function fulfillCheckoutSession(sessionId: string) {
  const stripe = getStripe();
  // Re-fetch from Stripe so we never trust payload contents beyond the verified event id.
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["line_items"],
  });

  // Only fulfill when money is actually collected (async methods fire a later event).
  if (session.payment_status !== "paid") return;
  if (session.metadata?.items === undefined) return; // not a merch session

  const supabase = createSupabaseServiceRoleClient();

  // Idempotency: one order row per Checkout Session.
  const { data: existing } = await supabase
    .from("orders")
    .select("id")
    .eq("stripe_session_id", session.id)
    .maybeSingle();
  if (existing) return;

  const parsed = parseItems(session.metadata.items);
  const variantIds = parsed.map((i) => i.variantId);

  const { data: variantRows } = await supabase
    .from("product_variants")
    .select("id, label, products(name)")
    .in("id", variantIds.length ? variantIds : ["00000000-0000-0000-0000-000000000000"]);

  const lineItems = session.line_items?.data ?? [];
  const items = parsed.map((item, index) => {
    const row = variantRows?.find((v: { id: string }) => v.id === item.variantId) as
      | { label: string; products: { name: string } | { name: string }[] | null }
      | undefined;
    const productRel = Array.isArray(row?.products) ? row?.products[0] : row?.products;
    const line = lineItems[index];
    return {
      variant_id: item.variantId,
      qty: item.qty,
      name: productRel?.name ?? line?.description ?? "Item",
      variant_label: row?.label ?? null,
      unit_amount: line ? Math.round(line.amount_total / Math.max(1, line.quantity ?? 1)) : null,
    };
  });

  const fulfillment = session.metadata.fulfillment === "pickup" ? "pickup" : "ship";
  const shipping = session.collected_information?.shipping_details ?? null;

  const { error: insertError } = await supabase.from("orders").insert({
    stripe_session_id: session.id,
    stripe_payment_intent_id:
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : (session.payment_intent?.id ?? null),
    customer_email: session.customer_details?.email ?? null,
    customer_name: session.customer_details?.name ?? shipping?.name ?? null,
    fulfillment_method: fulfillment,
    shipping_address: fulfillment === "ship" && shipping ? (shipping as never) : null,
    items,
    amount_subtotal: session.amount_subtotal ?? 0,
    amount_shipping: session.total_details?.amount_shipping ?? 0,
    amount_total: session.amount_total ?? 0,
    currency: session.currency ?? "usd",
    status: "paid",
    oversold: false,
  });

  if (insertError) {
    // 23505 = unique violation: a concurrent delivery already created the order.
    if (insertError.code === "23505") return;
    throw new Error(`orders insert failed: ${insertError.message}`);
  }

  // Decrement stock only for the delivery that created the order row.
  let oversold = false;
  for (const item of parsed) {
    const { data, error } = await supabase.rpc("merch_decrement_stock", {
      p_variant_id: item.variantId,
      p_qty: item.qty,
    });
    if (error) {
      console.error("[merch] stock decrement failed", item.variantId, error.message);
      oversold = true;
    } else if (data === false) {
      oversold = true;
    }
  }
  if (oversold) {
    await supabase.from("orders").update({ oversold: true }).eq("stripe_session_id", session.id);
  }
}

async function markRefunded(charge: Stripe.Charge) {
  if (!charge.refunded) return; // partial refunds are handled manually
  const paymentIntent =
    typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
  if (!paymentIntent) return;
  const supabase = createSupabaseServiceRoleClient();
  await supabase
    .from("orders")
    .update({ status: "refunded" })
    .eq("stripe_payment_intent_id", paymentIntent);
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let secret: string;
  try {
    secret = getStripeWebhookSecret();
  } catch {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  // Raw body is required for signature verification.
  const rawBody = await request.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(rawBody, signature, secret);
  } catch (error) {
    console.error("[stripe webhook] signature verification failed", error);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object as Stripe.Checkout.Session;
        await fulfillCheckoutSession(session.id);
        break;
      }
      case "charge.refunded": {
        await markRefunded(event.data.object as Stripe.Charge);
        break;
      }
      default:
        break;
    }
  } catch (error) {
    console.error("[stripe webhook] handler failed", event.type, error);
    // Non-2xx makes Stripe retry delivery.
    return NextResponse.json({ error: "Handler error" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
