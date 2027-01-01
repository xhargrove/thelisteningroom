"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { CartBadge } from "@/components/merch/cart-link";
import { isPublicNavActive, PUBLIC_NAV } from "@/lib/site-nav";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const mobileNavId = useId();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-night">
      <div className="relative z-50 mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3"
          onClick={() => setOpen(false)}
        >
          <Image
            src="/logo.png"
            alt="The Listening Xperience"
            width={851}
            height={315}
            className="h-14 w-auto sm:h-16 lg:h-[4.5rem]"
            priority
          />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {PUBLIC_NAV.map(({ href, label }) => {
            const active = isPublicNavActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-white/[0.09] text-white"
                    : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                {label}
                {href === "/merch" ? <CartBadge /> : null}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-white/15 p-2.5 text-zinc-200 md:hidden"
          aria-expanded={open}
          aria-controls={mobileNavId}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {open ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 bg-black/60 md:hidden"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <nav
            id={mobileNavId}
            className="relative z-50 border-t border-white/10 bg-night-elevated px-4 py-3 md:hidden"
            aria-label="Mobile"
          >
            <ul className="flex flex-col gap-1">
              {PUBLIC_NAV.map(({ href, label }) => {
                const active = isPublicNavActive(pathname, href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      className={`flex min-h-11 items-center rounded-lg px-3.5 py-3 text-base font-medium ${
                        active
                          ? "bg-white/[0.09] text-white"
                          : "text-zinc-200 hover:bg-white/[0.06] hover:text-white"
                      }`}
                      onClick={() => setOpen(false)}
                    >
                      {label}
                      {href === "/merch" ? <CartBadge /> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 border-t border-white/10 pt-3">
              <Link
                href="/submit-mix"
                className="flex min-h-11 items-center rounded-lg px-3.5 py-3 text-base font-medium text-zinc-200 hover:bg-white/[0.06] hover:text-white"
                onClick={() => setOpen(false)}
              >
                Submit mix
              </Link>
            </div>
          </nav>
        </>
      ) : null}
    </header>
  );
}
