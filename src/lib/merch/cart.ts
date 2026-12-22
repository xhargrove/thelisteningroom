"use client";

import { useSyncExternalStore } from "react";

export type CartItem = {
  variantId: string;
  slug: string;
  name: string;
  variantLabel: string;
  priceCents: number;
  imageUrl: string | null;
  qty: number;
};

export type FulfillmentChoice = "ship" | "pickup";

const STORAGE_KEY = "tlx-merch-cart-v1";
const MAX_QTY = 10;
const EMPTY: CartItem[] = [];

let cache: CartItem[] | null = null;
const listeners = new Set<() => void>();

function read(): CartItem[] {
  if (cache) return cache;
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    cache = Array.isArray(parsed)
      ? (parsed as CartItem[]).filter(
          (i) =>
            i &&
            typeof i.variantId === "string" &&
            typeof i.qty === "number" &&
            i.qty > 0 &&
            typeof i.priceCents === "number",
        )
      : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: CartItem[]) {
  cache = items;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // storage unavailable; keep in-memory only
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart(): CartItem[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((n, i) => n + i.qty, 0);
}

export function cartSubtotalCents(items: CartItem[]): number {
  return items.reduce((n, i) => n + i.qty * i.priceCents, 0);
}

export function addToCart(item: Omit<CartItem, "qty">, qty = 1) {
  const items = [...read()];
  const existing = items.find((i) => i.variantId === item.variantId);
  if (existing) {
    existing.qty = Math.min(MAX_QTY, existing.qty + qty);
    write(items.map((i) => (i.variantId === item.variantId ? { ...existing } : i)));
    return;
  }
  write([...items, { ...item, qty: Math.min(MAX_QTY, qty) }]);
}

export function setCartQty(variantId: string, qty: number) {
  if (qty <= 0) {
    write(read().filter((i) => i.variantId !== variantId));
    return;
  }
  write(read().map((i) => (i.variantId === variantId ? { ...i, qty: Math.min(MAX_QTY, qty) } : i)));
}

export function removeFromCart(variantId: string) {
  write(read().filter((i) => i.variantId !== variantId));
}

export function clearCart() {
  write([]);
}

export const CART_MAX_QTY = MAX_QTY;
