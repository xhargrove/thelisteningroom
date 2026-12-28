"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { isTrackablePath } from "@/lib/analytics/page-view";

export function PageViewBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || !isTrackablePath(pathname)) {
      return;
    }

    const payload = JSON.stringify({
      path: pathname,
      referrer: document.referrer || null,
    });

    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/page-view", blob)) {
        return;
      }
    }

    void fetch("/api/page-view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  }, [pathname]);

  return null;
}
