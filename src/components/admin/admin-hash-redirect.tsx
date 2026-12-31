"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const HASH_ROUTES: Record<string, string> = {
  emails: "/admin/emails",
  mixes: "/admin/mixes",
  "homepage-mixes": "/admin/mixes/homepage",
  videos: "/admin/videos",
  photos: "/admin/photos",
  events: "/admin/events",
  products: "/admin/merch",
  orders: "/admin/merch/orders",
};

/** Old dashboard bookmarks used /admin#emails and similar hashes. */
export function AdminHashRedirect() {
  const router = useRouter();

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    const next = HASH_ROUTES[hash];
    if (next) {
      router.replace(next);
    }
  }, [router]);

  return null;
}
