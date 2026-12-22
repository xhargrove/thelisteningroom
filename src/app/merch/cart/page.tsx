import type { Metadata } from "next";
import Link from "next/link";
import { CartView } from "@/components/merch/cart-view";
import { getShippingFlatCents } from "@/lib/stripe/client";

export const metadata: Metadata = { title: "Your cart" };
export const dynamic = "force-dynamic";

export default function CartPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <Link href="/merch" className="text-sm text-zinc-400 hover:text-white">
        ← Keep shopping
      </Link>
      <h1 className="mb-8 mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">Your cart</h1>
      <CartView shippingCents={getShippingFlatCents()} />
    </div>
  );
}
