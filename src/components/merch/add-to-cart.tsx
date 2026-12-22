"use client";

import Link from "next/link";
import { useState } from "react";
import { addToCart, CART_MAX_QTY } from "@/lib/merch/cart";
import type { MerchProduct } from "@/lib/merch/catalog";

export function AddToCart({ product }: { product: MerchProduct }) {
  const firstAvailable = product.variants.find((v) => !v.soldOut) ?? null;
  const [variantId, setVariantId] = useState<string | null>(firstAvailable?.id ?? null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (product.soldOut) {
    return (
      <p className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-300">
        This item is sold out.
      </p>
    );
  }

  const selected = product.variants.find((v) => v.id === variantId) ?? null;
  const maxQty =
    selected && selected.stock !== null ? Math.min(CART_MAX_QTY, selected.stock) : CART_MAX_QTY;
  const showVariantPicker = product.variants.length > 1 || product.variants[0]?.label !== "One size";

  function handleAdd() {
    if (!selected) return;
    addToCart(
      {
        variantId: selected.id,
        slug: product.slug,
        name: product.name,
        variantLabel: selected.label,
        priceCents: product.priceCents,
        imageUrl: product.images[0] ?? null,
      },
      Math.min(qty, maxQty),
    );
    setAdded(true);
  }

  return (
    <div className="space-y-5">
      {showVariantPicker ? (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-zinc-300">Size / option</legend>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => {
              const active = v.id === variantId;
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={v.soldOut}
                  onClick={() => {
                    setVariantId(v.id);
                    setQty(1);
                    setAdded(false);
                  }}
                  className={`min-w-12 rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                    active
                      ? "border-zinc-100 bg-zinc-100 text-zinc-900"
                      : "border-white/15 text-zinc-200 hover:border-white/40"
                  } ${v.soldOut ? "cursor-not-allowed line-through opacity-40 hover:border-white/15" : ""}`}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
          {selected && selected.stock !== null && selected.stock <= 5 ? (
            <p className="mt-2 text-xs text-amber-300">Only {selected.stock} left</p>
          ) : null}
        </fieldset>
      ) : null}

      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-zinc-300" htmlFor="merch-qty">
          Qty
        </label>
        <select
          id="merch-qty"
          value={qty}
          onChange={(e) => {
            setQty(Number(e.target.value));
            setAdded(false);
          }}
          className="ui-input px-3 py-2 text-sm"
        >
          {Array.from({ length: Math.max(1, maxQty) }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleAdd} disabled={!selected} className="ui-btn-primary">
          Add to cart
        </button>
        {added ? (
          <Link href="/merch/cart" className="text-sm text-accent underline-offset-4 hover:underline">
            Added — view cart
          </Link>
        ) : null}
      </div>
    </div>
  );
}
