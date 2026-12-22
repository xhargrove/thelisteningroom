import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminLogoutButton } from "@/components/admin/admin-logout-button";
import { MerchProductForm, type AdminProduct } from "@/components/admin/merch-product-form";
import { MerchProductRow } from "@/components/admin/merch-product-row";
import { OrderFulfilledButton } from "@/components/admin/order-fulfilled-button";
import { SectionCard } from "@/components/admin/section-card";
import { isAdminUser } from "@/lib/auth/is-admin";
import { formatMoney } from "@/lib/merch/format";
import { coercePhotoUrls } from "@/lib/photos/media-urls";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service";

export const metadata: Metadata = {
  title: "TLX Store · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type OrderItem = { name?: string; variant_label?: string | null; qty?: number };
type Address = {
  name?: string | null;
  address?: {
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    postal_code?: string | null;
    country?: string | null;
  } | null;
};

function formatAddress(value: unknown): string {
  const a = value as Address | null;
  if (!a?.address) return "";
  const { line1, line2, city, state, postal_code } = a.address;
  return [a.name, line1, line2, [city, state, postal_code].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(", ");
}

export default async function AdminMerchPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !isAdminUser(user)) {
    redirect("/admin/login");
  }

  const db = createSupabaseServiceRoleClient();
  const [productsRes, variantsRes, ordersRes] = await Promise.all([
    db.from("products").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
    db.from("product_variants").select("*").order("sort_order", { ascending: true }),
    db.from("orders").select("*").order("created_at", { ascending: false }).limit(200),
  ]);

  const loadError =
    productsRes.error?.message ?? variantsRes.error?.message ?? ordersRes.error?.message ?? null;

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
  const orders = ordersRes.data ?? [];
  const openOrders = orders.filter((o) => o.status === "paid").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <nav className="mb-3 text-sm">
            <Link href="/admin" className="text-zinc-400 transition hover:text-white">
              ← Dashboard
            </Link>
          </nav>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">TLX Store</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">
            Manage products, sizes and stock, then fulfill orders (shipped or event pickup).
          </p>
          <p className="mt-1 text-sm text-zinc-500">{user.email}</p>
        </div>
        <AdminLogoutButton />
      </div>

      {loadError ? (
        <p className="mt-8 rounded-lg border border-amber-500/30 bg-amber-950/25 px-4 py-3 text-sm text-amber-100">
          Could not load TLX Store data: {loadError}. Run the migration{" "}
          <code>supabase/migrations/20260501190000_merch_store.sql</code> in Supabase if you haven&apos;t.
        </p>
      ) : null}

      <div className="mt-10 space-y-8">
        <SectionCard id="products" title="Products" description="Hidden products are not visible in the shop.">
          {products.length === 0 ? (
            <p className="mb-6 text-sm text-zinc-400">No products yet. Add your first one below.</p>
          ) : (
            <ul className="mb-6 space-y-3">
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
          <MerchProductForm />
        </SectionCard>

        <SectionCard
          id="orders"
          title={`Orders${openOrders ? ` · ${openOrders} to fulfill` : ""}`}
          description="Paid orders appear here automatically via the Stripe webhook."
        >
          <div className="mb-4">
            <a
              href="/admin/export/merch-orders"
              className="ui-btn-ghost inline-block px-3 py-1.5 text-sm"
            >
              Export CSV
            </a>
          </div>
          {orders.length === 0 ? (
            <p className="text-sm text-zinc-400">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[56rem] text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-zinc-500">
                  <tr>
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Items</th>
                    <th className="py-2 pr-3">Method</th>
                    <th className="py-2 pr-3">Total</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-zinc-300">
                  {orders.map((order) => {
                    const items = (Array.isArray(order.items) ? order.items : []) as OrderItem[];
                    const address = formatAddress(order.shipping_address);
                    return (
                      <tr key={order.id} className="align-top">
                        <td className="py-3 pr-3 whitespace-nowrap">
                          {new Date(order.created_at).toLocaleDateString("en-US")}
                        </td>
                        <td className="py-3 pr-3">
                          <p className="text-white">{order.customer_name ?? "—"}</p>
                          <p className="text-xs text-zinc-500">{order.customer_email ?? ""}</p>
                        </td>
                        <td className="py-3 pr-3">
                          {items.map((item, i) => (
                            <p key={i}>
                              {item.qty}× {item.name}
                              {item.variant_label ? ` (${item.variant_label})` : ""}
                            </p>
                          ))}
                          {order.oversold ? (
                            <p className="mt-1 text-xs font-medium text-amber-300">
                              Oversold — stock ran out; review before fulfilling
                            </p>
                          ) : null}
                        </td>
                        <td className="py-3 pr-3">
                          {order.fulfillment_method === "pickup" ? "Event pickup" : "Ship"}
                          {address ? <p className="text-xs text-zinc-500">{address}</p> : null}
                        </td>
                        <td className="py-3 pr-3 whitespace-nowrap">
                          {formatMoney(order.amount_total, order.currency)}
                        </td>
                        <td className="py-3 pr-3 capitalize">{order.status}</td>
                        <td className="py-3">
                          {order.status !== "refunded" ? (
                            <OrderFulfilledButton
                              orderId={order.id}
                              fulfilled={order.status === "fulfilled"}
                            />
                          ) : null}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
