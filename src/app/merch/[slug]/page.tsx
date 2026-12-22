import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/merch/add-to-cart";
import { ImageGallery } from "@/components/merch/image-gallery";
import { loadProductBySlug } from "@/lib/merch/catalog";
import { formatMoney } from "@/lib/merch/format";
import { getSiteUrl } from "@/lib/stripe/client";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await loadProductBySlug(slug);
  if (!product) return { title: "TLX Store" };
  return {
    title: product.name,
    description: product.description ?? `${product.name} — The Listening Xperience, TLX Store.`,
    openGraph: {
      title: product.name,
      description: product.description ?? undefined,
      images: product.images[0] ? [{ url: product.images[0] }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await loadProductBySlug(slug);
  if (!product) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? undefined,
    image: product.images,
    url: `${getSiteUrl()}/merch/${product.slug}`,
    offers: {
      "@type": "Offer",
      priceCurrency: product.currency.toUpperCase(),
      price: (product.priceCents / 100).toFixed(2),
      availability: product.soldOut
        ? "https://schema.org/OutOfStock"
        : "https://schema.org/InStock",
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Link href="/merch" className="text-sm text-zinc-400 hover:text-white">
        ← TLX Store
      </Link>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <ImageGallery images={product.images} alt={product.name} />
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{product.name}</h1>
          <p className="mt-3 text-2xl font-medium text-accent">
            {formatMoney(product.priceCents, product.currency)}
          </p>
          {product.description ? (
            <p className="mt-5 whitespace-pre-line text-zinc-300">{product.description}</p>
          ) : null}
          <div className="mt-8">
            <AddToCart product={product} />
          </div>
          <p className="mt-8 text-sm text-zinc-500">
            Ship anywhere in the US, or pick up free at an upcoming event.
          </p>
        </div>
      </div>
    </div>
  );
}
