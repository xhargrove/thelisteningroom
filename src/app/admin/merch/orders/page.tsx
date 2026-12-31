import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { MerchOrdersTable } from "@/components/admin/merch-orders-table";
import { SectionCard } from "@/components/admin/section-card";
import { MERCH_SUBNAV } from "@/lib/admin/admin-nav";
import { requireAdminPageDb } from "@/lib/admin/require-admin-page";

export const metadata: Metadata = {
  title: "Store orders · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminMerchOrdersPage() {
  const { user, db } = await requireAdminPageDb();
  const ordersRes = await db.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
  const orders = ordersRes.data ?? [];
  const openOrders = orders.filter((o) => o.status === "paid").length;

  return (
    <AdminShell
      email={user.email}
      title="Store orders"
      description="Fulfill paid orders for shipping or event pickup."
      subnav={MERCH_SUBNAV}
      actions={
        <a href="/admin/export/merch-orders" className="ui-btn-ghost inline-flex items-center px-3 py-1.5">
          Export orders CSV
        </a>
      }
    >
      {ordersRes.error ? (
        <p className="mt-8 rounded-lg border border-amber-500/30 bg-amber-950/25 px-4 py-3 text-sm text-amber-100">
          Could not load orders: {ordersRes.error.message}
        </p>
      ) : null}

      <div className="mt-10">
        <SectionCard
          id="orders"
          title={`Orders${openOrders ? ` · ${openOrders} to fulfill` : ""}`}
          description="Paid orders appear here automatically via the Stripe webhook."
        >
          <MerchOrdersTable orders={orders} />
        </SectionCard>
      </div>
    </AdminShell>
  );
}
