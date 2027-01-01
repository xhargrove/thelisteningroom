import type { Metadata } from "next";
import Link from "next/link";
import { EmailSignupForm } from "@/components/email-signup-form";
import { PageHeader } from "@/components/ui/page-header";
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
    <div className="min-h-[70vh] pt-10 sm:pt-14">
      <div className="mx-auto max-w-md px-4 pb-20 sm:px-6">
        <PageHeader
          kicker="Join the list"
          title="Stay in the loop"
          description="Be first to hear about events, new mixes, and nights at The Listening Xperience. Takes under a minute."
        />

        <EmailSignupForm source={source} variant="page" />

        <p className="mt-8 text-center text-xs leading-relaxed text-zinc-400">
          No spam. We only send music, events, and community updates. Unsubscribe anytime.
        </p>

        <nav
          className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm"
          aria-label="Explore the site"
        >
          <Link href="/events" className="text-zinc-300 transition hover:text-white">
            Upcoming events
          </Link>
          <Link href="/videos" className="text-zinc-300 transition hover:text-white">
            Watch sets
          </Link>
          <Link href="/submit-mix" className="text-zinc-300 transition hover:text-white">
            Submit a mix
          </Link>
        </nav>
      </div>
    </div>
  );
}
