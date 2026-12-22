import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/merch/product-card";
import { loadActiveProducts } from "@/lib/merch/catalog";

export const metadata: Metadata = {
  title: "TLX Store",
  description: "The official The Listening Xperience store. Ship it to you or pick it up at an event.",
};

export const dynamic = "force-dynamic";

export default async function MerchPage() {
  const products = await loadActiveProducts();

  return (
    <div className="relative min-h-[60vh] overflow-hidden pt-12 sm:pt-14 lg:pt-16">
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-accent/5 via-transparent to-transparent"
        aria-hidden
      />
      <div className="relative mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <header className="mb-12 text-center sm:mb-14">
          <h1 className="mb-4 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            TLX Store
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-zinc-400">
            Rep The Listening Xperience. Have it shipped, or pick it up free at an upcoming event.
          </p>
          <p className="mt-4">
            <Link href="/merch/cart" className="text-sm text-accent underline-offset-4 hover:underline">
              View cart
            </Link>
          </p>
        </header>

        {products.length === 0 ? (
          <p className="mx-auto max-w-xl text-center text-zinc-300">
            New drops are coming soon. Check back shortly.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
