"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type AdminSubnavLink = {
  href: string;
  label: string;
};

export function AdminSubnav({ links }: { links: AdminSubnavLink[] }) {
  const pathname = usePathname();

  return (
    <nav className="mt-4 flex flex-wrap gap-2" aria-label="Section pages">
      {links.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={
              active
                ? "rounded-full border border-accent/40 bg-accent/15 px-3 py-1.5 text-sm font-medium text-white"
                : "rounded-full border border-white/15 bg-white/[0.03] px-3 py-1.5 text-sm font-medium text-zinc-300 transition hover:border-white/30 hover:bg-white/[0.07] hover:text-white"
            }
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
