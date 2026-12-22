"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { createCheckoutSession } from "@/app/actions/merch-checkout";
import {
  CART_MAX_QTY,
  cartSubtotalCents,
  removeFromCart,
  setCartQty,
  useCart,
  type FulfillmentChoice,
} from "@/lib/merch/cart";
import { formatMoney } from "@/lib/merch/format";

export function CartView({ shippingCents }: { shippingCents: number }) {
  const items = useCart();
  const [fulfillment, setFulfillment] = useState<FulfillmentChoice>("ship");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (items.length === 0) {
    return (
      <div className="panel mx-auto max-w-xl p-8 text-center">
        <p className="text-zinc-300">Your cart is empty.</p>
        <Link href="/merch" className="ui-btn-primary mt-5 inline-block">
          Browse the TLX Store
        </Link>
      </div>
    );
  }

  const subtotal = cartSubtotalCents(items);
  const shipping = fulfillment === "ship" ? shippingCents : 0;
  const total = subtotal + shipping;

  function checkout() {
    setError(null);
    startTransition(async () => {
      const result = await createCheckoutSession(
        items.map((i) => ({ variantId: i.variantId, qty: i.qty })),
        fulfillment,
      );
      if (result.ok) {
        window.location.assign(result.url);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.variantId} className="panel flex gap-4 p-4">
            <Link href={`/merch/${item.slug}`} className="shrink-0">
              {item.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.imageUrl} alt="" className="h-20 w-20 rounded-lg object-cover" />
              ) : (
                <div className="h-20 w-20 rounded-lg bg-white/[0.05]" />
              )}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col justify-between">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-white">{item.name}</p>
                  <p className="text-sm text-zinc-400">{item.variantLabel}</p>
                </div>
                <p className="shrink-0 font-medium text-zinc-100">
                  {formatMoney(item.priceCents * item.qty)}
                </p>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <select
                  aria-label={`Quantity for ${item.name}`}
                  value={item.qty}
                  onChange={(e) => setCartQty(item.variantId, Number(e.target.value))}
                  className="ui-input px-2 py-1"
                >
                  {Array.from({ length: CART_MAX_QTY }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.variantId)}
                  className="text-zinc-400 underline-offset-4 hover:text-white hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="panel h-fit space-y-5 p-5">
        <fieldset className="space-y-2">
          <legend className="mb-1 text-sm font-medium text-zinc-300">How do you want it?</legend>
          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm ${
              fulfillment === "ship" ? "border-zinc-300 bg-white/[0.05]" : "border-white/10"
            }`}
          >
            <input
              type="radio"
              name="fulfillment"
              checked={fulfillment === "ship"}
              onChange={() => setFulfillment("ship")}
              className="mt-1"
            />
            <span>
              <span className="block font-medium text-white">
                Ship to me · {formatMoney(shippingCents)}
              </span>
              <span className="text-zinc-400">US addresses only</span>
            </span>
          </label>
          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm ${
              fulfillment === "pickup" ? "border-zinc-300 bg-white/[0.05]" : "border-white/10"
            }`}
          >
            <input
              type="radio"
              name="fulfillment"
              checked={fulfillment === "pickup"}
              onChange={() => setFulfillment("pickup")}
              className="mt-1"
            />
            <span>
              <span className="block font-medium text-white">Pick up at an event · Free</span>
              <span className="text-zinc-400">We&apos;ll email you where and when</span>
            </span>
          </label>
        </fieldset>

        <dl className="space-y-1.5 text-sm">
          <div className="flex justify-between text-zinc-300">
            <dt>Subtotal</dt>
            <dd>{formatMoney(subtotal)}</dd>
          </div>
          <div className="flex justify-between text-zinc-300">
            <dt>{fulfillment === "ship" ? "Shipping" : "Pickup"}</dt>
            <dd>{shipping === 0 ? "Free" : formatMoney(shipping)}</dd>
          </div>
          <div className="flex justify-between border-t border-white/10 pt-2 text-base font-semibold text-white">
            <dt>Total</dt>
            <dd>{formatMoney(total)}</dd>
          </div>
        </dl>

        {error ? (
          <p className="rounded-lg border border-red-500/30 bg-red-950/30 px-3 py-2 text-sm text-red-200">
            {error}
          </p>
        ) : null}

        <button type="button" onClick={checkout} disabled={pending} className="ui-btn-primary w-full">
          {pending ? "Redirecting to checkout…" : "Checkout"}
        </button>
        <p className="text-center text-xs text-zinc-500">
          Secure payment by Stripe. Final prices and stock are confirmed at checkout.
        </p>
      </aside>
    </div>
  );
}
