import type { Metadata } from "next";
import Link from "next/link";
import { EmailSignupForm } from "@/components/email-signup-form";
import { DEFAULT_SIGNUP_SOURCE, sanitizeSignupSource } from "@/lib/email-signup/source";

export const metadata: Metadata = {
  title: "Join the list",
  description:
    "Get updates on mixes, events, and nights at The Listening Xperience. Sign up in under a minute.",
};

export const dynamic = "force-dynamic";

type JoinPageProps = {
  searchParams: Promise<{ src?: string | string[] }>;
};

export default async function JoinPage({ searchParams }: JoinPageProps) {
  const params = await searchParams;
  const rawSrc = Array.isArray(params.src) ? params.src[0] : params.src;
  const source = sanitizeSignupSource(rawSrc) ?? DEFAULT_SIGNUP_SOURCE;

  return (
    <div className="relative min-h-[70vh] overflow-hidden pt-10 sm:pt-14">
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-accent/5 via-transparent to-accent-secondary/5"
        aria-hidden
      />
      <div className="relative mx-auto max-w-md px-4 pb-20 sm:px-6">
        <header className="text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-4 py-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-accent motion-safe:animate-pulse"
              aria-hidden
            />
            <span className="text-sm font-medium text-zinc-200">Join the list</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Stay in the loop
          </h1>
          <p className="mt-3 text-base text-zinc-400">
            Be first to hear about events, new mixes, and nights at The Listening Xperience.
            Takes under a minute.
          </p>
        </header>

        <EmailSignupForm source={source} variant="page" />

        <p className="mt-8 text-center text-xs leading-relaxed text-zinc-500">
          No spam. We only send music, events, and community updates. Unsubscribe anytime.
        </p>

        <nav
          className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm"
          aria-label="Explore the site"
        >
          <Link href="/events" className="text-zinc-400 transition hover:text-white">
            Upcoming events
          </Link>
          <Link href="/videos" className="text-zinc-400 transition hover:text-white">
            Watch sets
          </Link>
          <Link href="/submit-mix" className="text-zinc-400 transition hover:text-white">
            Submit a mix
          </Link>
        </nav>
      </div>
    </div>
  );
}
