import { coercePhotoUrls } from "@/lib/photos/media-urls";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { hasSupabasePublicConfig } from "@/lib/supabase/env";

export type MerchVariant = {
  id: string;
  label: string;
  /** null = unlimited */
  stock: number | null;
  soldOut: boolean;
};

export type MerchProduct = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  priceCents: number;
  currency: string;
  images: string[];
  variants: MerchVariant[];
  /** Every variant is sold out (or there are no variants). */
  soldOut: boolean;
};

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price_cents: number;
  currency: string;
  image_urls: unknown;
};

type VariantRow = {
  id: string;
  product_id: string;
  label: string;
  stock_quantity: number | null;
  sort_order: number;
};

function assemble(products: ProductRow[], variants: VariantRow[]): MerchProduct[] {
  return products.map((p) => {
    const vs: MerchVariant[] = variants
      .filter((v) => v.product_id === p.id)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((v) => ({
        id: v.id,
        label: v.label,
        stock: v.stock_quantity,
        soldOut: v.stock_quantity !== null && v.stock_quantity <= 0,
      }));
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      description: p.description,
      priceCents: p.price_cents,
      currency: p.currency,
      images: coercePhotoUrls(p.image_urls as never),
      variants: vs,
      soldOut: vs.length === 0 || vs.every((v) => v.soldOut),
    };
  });
}

export async function loadActiveProducts(): Promise<MerchProduct[]> {
  if (!hasSupabasePublicConfig()) return [];
  const supabase = await createSupabaseServerClient();
  const { data: products, error } = await supabase
    .from("products")
    .select("id, slug, name, description, price_cents, currency, image_urls")
    .eq("active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error || !products?.length) return [];

  const { data: variants } = await supabase
    .from("product_variants")
    .select("id, product_id, label, stock_quantity, sort_order")
    .in(
      "product_id",
      products.map((p) => p.id),
    );

  return assemble(products as ProductRow[], (variants ?? []) as VariantRow[]);
}

export async function loadProductBySlug(slug: string): Promise<MerchProduct | null> {
  if (!hasSupabasePublicConfig()) return null;
  const supabase = await createSupabaseServerClient();
  const { data: product } = await supabase
    .from("products")
    .select("id, slug, name, description, price_cents, currency, image_urls")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  if (!product) return null;

  const { data: variants } = await supabase
    .from("product_variants")
    .select("id, product_id, label, stock_quantity, sort_order")
    .eq("product_id", product.id);

  return assemble([product as ProductRow], (variants ?? []) as VariantRow[])[0] ?? null;
}
