import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/merch/product-card";
import { PageHeader } from "@/components/ui/page-header";
import { loadActiveProducts } from "@/lib/merch/catalog";

export const metadata: Metadata = {
  title: "TLX Store",
  description: "The official The Listening Xperience store. Ship it to you or pick it up at an event.",
};

export const dynamic = "force-dynamic";

export default async function MerchPage() {
  const products = await loadActiveProducts();

  return (
    <div className="min-h-[60vh] pt-12 sm:pt-14 lg:pt-16">
      <div className="page-wrap">
        <PageHeader
          title="TLX Store"
          description="Rep The Listening Xperience. Have it shipped, or pick it up free at an upcoming event."
        >
          <p className="mt-4">
            <Link href="/merch/cart" className="text-sm text-zinc-200 underline-offset-4 hover:underline">
              View cart
            </Link>
          </p>
        </PageHeader>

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
