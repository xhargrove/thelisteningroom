import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { MerchProductRow } from "@/components/admin/merch-product-row";
import { SectionCard } from "@/components/admin/section-card";
import { MERCH_SUBNAV } from "@/lib/admin/admin-nav";
import { requireAdminPageDb } from "@/lib/admin/require-admin-page";
import { coercePhotoUrls } from "@/lib/photos/media-urls";
import type { AdminProduct } from "@/components/admin/merch-product-form";

export const metadata: Metadata = {
  title: "TLX Store · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminMerchPage() {
  const { user, db } = await requireAdminPageDb();
  const [productsRes, variantsRes] = await Promise.all([
    db.from("products").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
    db.from("product_variants").select("*").order("sort_order", { ascending: true }),
  ]);

  const loadError = productsRes.error?.message ?? variantsRes.error?.message ?? null;

  const products: AdminProduct[] = (productsRes.data ?? []).map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description,
    priceCents: p.price_cents,
    images: coercePhotoUrls(p.image_urls),
    active: p.active,
    variants: (variantsRes.data ?? [])
      .filter((v) => v.product_id === p.id)
      .map((v) => ({ label: v.label, stock: v.stock_quantity })),
  }));

  return (
    <AdminShell
      email={user.email}
      title="Store products"
      description="Manage products, sizes, stock, and shop visibility."
      subnav={MERCH_SUBNAV}
    >
      {loadError ? (
        <p className="mt-8 rounded-lg border border-amber-500/30 bg-amber-950/25 px-4 py-3 text-sm text-amber-100">
          Could not load TLX Store data: {loadError}. Run the migration{" "}
          <code>supabase/migrations/20260501190000_merch_store.sql</code> in Supabase if you haven&apos;t.
        </p>
      ) : null}

      <div className="mt-10">
        <SectionCard id="products" title="Products" description="Hidden products are not visible in the shop.">
          {products.length === 0 ? (
            <p className="text-sm text-zinc-400">No products yet. Add your first one from Add product.</p>
          ) : (
            <ul className="space-y-3">
              {products.map((product, i) => (
                <MerchProductRow
                  key={product.id}
                  product={product}
                  isFirst={i === 0}
                  isLast={i === products.length - 1}
                />
              ))}
            </ul>
          )}
        </SectionCard>
      </div>
    </AdminShell>
  );
}
