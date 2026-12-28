"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/emails", label: "Emails" },
  { href: "/admin/mixes", label: "Mixes" },
  { href: "/admin/videos", label: "Videos" },
  { href: "/admin/photos", label: "Photos" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/merch", label: "TLX Store" },
  { href: "/admin/qr", label: "QR codes" },
  { href: "/admin/analyst", label: "Insights" },
];

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav
      className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="Dashboard sections"
    >
      {links.map(({ href, label }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={
              active
                ? "shrink-0 rounded-full border border-white/40 bg-white/[0.12] px-4 py-2 text-sm font-medium text-white"
                : "shrink-0 rounded-full border border-white/15 bg-white/[0.03] px-4 py-2 text-sm font-medium text-zinc-300 transition hover:border-white/30 hover:bg-white/[0.07] hover:text-white"
            }
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
