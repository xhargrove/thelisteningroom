"use client";

import { useEffect } from "react";
import { clearCart } from "@/lib/merch/cart";

export function ClearCart() {
  useEffect(() => {
    clearCart();
  }, []);
  return null;
}
