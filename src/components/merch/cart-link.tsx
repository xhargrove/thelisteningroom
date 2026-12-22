"use client";

import { cartCount, useCart } from "@/lib/merch/cart";

/** Small count badge shown next to the TLX Store nav label. */
export function CartBadge() {
  const count = cartCount(useCart());
  if (count === 0) return null;
  return (
    <span className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-zinc-100 px-1.5 text-xs font-semibold text-zinc-900">
      {count}
    </span>
  );
}
