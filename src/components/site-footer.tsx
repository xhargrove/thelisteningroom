import Link from "next/link";
import { PUBLIC_NAV } from "@/lib/site-nav";
import { TLX_SOCIAL_LINKS } from "@/lib/social-links";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-night-elevated">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm text-zinc-300">
          © {new Date().getFullYear()} The Listening Xperience
        </p>
        <div className="flex flex-wrap gap-4 text-sm text-zinc-300">
          {PUBLIC_NAV.filter((item) => item.href !== "/").map(({ href, label }) => (
            <Link key={href} href={href} className="transition hover:text-white">
              {label}
            </Link>
          ))}
          <Link href="/submit-mix" className="transition hover:text-white">
            Submit mix
          </Link>
          <a
            href={TLX_SOCIAL_LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-white"
          >
            Instagram
          </a>
          <a
            href={TLX_SOCIAL_LINKS.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-white"
          >
            YouTube
          </a>
          <a
            href={TLX_SOCIAL_LINKS.tiktok}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-white"
          >
            TikTok
          </a>
        </div>
      </div>
    </footer>
  );
}
