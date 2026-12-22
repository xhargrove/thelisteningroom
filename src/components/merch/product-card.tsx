import Link from "next/link";
import { formatMoney } from "@/lib/merch/format";
import type { MerchProduct } from "@/lib/merch/catalog";

export function ProductCard({ product }: { product: MerchProduct }) {
  const image = product.images[0];
  return (
    <Link
      href={`/merch/${product.slug}`}
      className="group panel overflow-hidden transition hover:border-white/25"
    >
      <div className="relative aspect-square overflow-hidden bg-white/[0.04]">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-zinc-500">
            No image
          </div>
        )}
        {product.soldOut ? (
          <span className="absolute left-3 top-3 rounded-full bg-black/80 px-3 py-1 text-xs font-semibold text-zinc-200">
            Sold out
          </span>
        ) : null}
      </div>
      <div className="flex items-center justify-between gap-3 p-4">
        <h2 className="truncate text-base font-semibold text-white">{product.name}</h2>
        <p className="shrink-0 text-base font-medium text-accent">
          {formatMoney(product.priceCents, product.currency)}
        </p>
      </div>
    </Link>
  );
}
