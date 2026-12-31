import { OrderFulfilledButton } from "@/components/admin/order-fulfilled-button";
import { formatMoney } from "@/lib/merch/format";
import type { TableRow } from "@/types/database";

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

export function MerchOrdersTable({ orders }: { orders: TableRow<"orders">[] }) {
  if (orders.length === 0) {
    return <p className="text-sm text-zinc-400">No orders yet.</p>;
  }

  return (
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
  );
}
