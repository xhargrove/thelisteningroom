"use client";

import { useTransition } from "react";
import { setOrderFulfilled } from "@/app/actions/admin-merch";

export function OrderFulfilledButton({ orderId, fulfilled }: { orderId: string; fulfilled: boolean }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(async () => void (await setOrderFulfilled(orderId, !fulfilled)))}
      className="ui-btn-ghost px-3 py-1.5 text-xs"
    >
      {fulfilled ? "Undo" : "Mark fulfilled"}
    </button>
  );
}
