import type { Metadata } from "next";
import Link from "next/link";
import { ClearCart } from "@/components/merch/clear-cart";
import { getStripe, isStripeConfigured } from "@/lib/stripe/client";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ session_id?: string | string[] }> };

export default async function MerchSuccessPage({ searchParams }: Props) {
  const params = await searchParams;
  const sessionId = Array.isArray(params.session_id) ? params.session_id[0] : params.session_id;

  let paid = false;
  let email: string | null = null;
  let pickup = false;

  if (sessionId && /^cs_[A-Za-z0-9_]+$/.test(sessionId) && isStripeConfigured()) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(sessionId);
      paid = session.payment_status === "paid";
      email = session.customer_details?.email ?? null;
      pickup = session.metadata?.fulfillment === "pickup";
    } catch {
      // Display is best-effort; fulfillment is handled by the webhook.
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-24 pt-16 text-center sm:px-6">
      {paid ? <ClearCart /> : null}
      <h1 className="text-4xl font-bold tracking-tight text-white">
        {paid ? "Thank you!" : "Order received"}
      </h1>
      <p className="mt-4 text-zinc-300">
        {paid
          ? pickup
            ? "Your payment went through. We'll email you where and when to pick up your order at an upcoming event."
            : "Your payment went through. We'll get your order packed and shipped soon."
          : "We're confirming your payment. You'll get an email receipt from Stripe once it clears."}
      </p>
      {email ? <p className="mt-2 text-sm text-zinc-400">Receipt sent to {email}.</p> : null}
      <Link href="/merch" className="ui-btn-primary mt-8 inline-block">
        Back to the TLX Store
      </Link>
    </div>
  );
}
