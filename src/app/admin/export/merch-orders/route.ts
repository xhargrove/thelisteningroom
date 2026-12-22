import { buildCsv, csvResponse } from "@/lib/admin/csv";
import { requireAdminServiceRoleClient } from "@/lib/admin/require-admin";

const COLUMNS = [
  "order_id",
  "created_at",
  "status",
  "fulfillment",
  "customer_name",
  "customer_email",
  "items",
  "shipping_address",
  "subtotal",
  "shipping",
  "total",
  "currency",
  "oversold",
  "fulfilled_at",
] as const;

type Item = { name?: string; variant_label?: string | null; qty?: number };
type Addr = {
  name?: string | null;
  address?: Record<string, string | null> | null;
};

export async function GET() {
  try {
    const supabase = await requireAdminServiceRoleClient();
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) return new Response(error.message, { status: 500 });

    const rows = (data ?? []).map((o) => {
      const items = (Array.isArray(o.items) ? o.items : []) as Item[];
      const addr = o.shipping_address as Addr | null;
      const a = addr?.address;
      return {
        order_id: o.id,
        created_at: o.created_at,
        status: o.status,
        fulfillment: o.fulfillment_method,
        customer_name: o.customer_name ?? "",
        customer_email: o.customer_email ?? "",
        items: items
          .map((i) => `${i.qty}x ${i.name}${i.variant_label ? ` (${i.variant_label})` : ""}`)
          .join("; "),
        shipping_address: a
          ? [addr?.name, a.line1, a.line2, a.city, a.state, a.postal_code, a.country]
              .filter(Boolean)
              .join(", ")
          : "",
        subtotal: (o.amount_subtotal / 100).toFixed(2),
        shipping: (o.amount_shipping / 100).toFixed(2),
        total: (o.amount_total / 100).toFixed(2),
        currency: o.currency,
        oversold: o.oversold,
        fulfilled_at: o.fulfilled_at ?? "",
      };
    });

    return csvResponse("merch-orders.csv", buildCsv(rows, COLUMNS));
  } catch {
    return new Response("Unauthorized", { status: 401 });
  }
}
