"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { deleteProduct, moveProduct, setProductActive } from "@/app/actions/admin-merch";
import { formatMoney } from "@/lib/merch/format";
import { MerchProductForm, type AdminProduct } from "./merch-product-form";

export function MerchProductRow({
  product,
  isFirst,
  isLast,
}: {
  product: AdminProduct;
  isFirst: boolean;
  isLast: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(action: () => Promise<{ ok: boolean; message?: string }>) {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (!result.ok) setError(result.message ?? "Something went wrong.");
    });
  }

  const stockSummary = product.variants
    .map((v) => `${v.label}${v.stock === null ? "" : ` (${v.stock})`}`)
    .join(" · ");

  return (
    <li className="panel-subtle p-4">
      <div className="flex flex-wrap items-center gap-4">
        {product.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.images[0]} alt="" className="h-16 w-16 rounded-lg object-cover" />
        ) : (
          <div className="h-16 w-16 rounded-lg bg-white/[0.05]" />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-white">
            {product.name}{" "}
            <span
              className={`ml-1 rounded-full px-2 py-0.5 text-xs ${
                product.active ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-zinc-400"
              }`}
            >
              {product.active ? "Published" : "Hidden"}
            </span>
          </p>
          <p className="text-sm text-zinc-400">
            {formatMoney(product.priceCents)} · {stockSummary || "No options"}
          </p>
          <Link href={`/merch/${product.slug}`} className="text-xs text-zinc-500 hover:text-white">
            /merch/{product.slug}
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <button
            type="button"
            disabled={pending || isFirst}
            onClick={() => run(() => moveProduct(product.id, "up"))}
            className="ui-btn-ghost px-3 py-1.5 disabled:opacity-40"
            aria-label="Move up"
          >
            ↑
          </button>
          <button
            type="button"
            disabled={pending || isLast}
            onClick={() => run(() => moveProduct(product.id, "down"))}
            className="ui-btn-ghost px-3 py-1.5 disabled:opacity-40"
            aria-label="Move down"
          >
            ↓
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => setProductActive(product.id, !product.active))}
            className="ui-btn-ghost px-3 py-1.5"
          >
            {product.active ? "Hide" : "Publish"}
          </button>
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="ui-btn-ghost px-3 py-1.5"
          >
            {editing ? "Close" : "Edit"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (window.confirm(`Delete "${product.name}"? This can't be undone.`)) {
                run(() => deleteProduct(product.id));
              }
            }}
            className="rounded-xl border border-red-500/30 px-3 py-1.5 text-red-300 transition hover:bg-red-500/10"
          >
            Delete
          </button>
        </div>
      </div>
      {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}
      {editing ? (
        <div className="mt-4">
          <MerchProductForm product={product} onDone={() => setEditing(false)} />
        </div>
      ) : null}
    </li>
  );
}
