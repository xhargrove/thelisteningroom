import Link from "next/link";
import { FeaturedMixCard } from "@/components/home/featured-mix-card";
import type { FeaturedMixCardMix } from "@/components/home/featured-mix-card";

export function TlxRadioSection({
  mix,
  artworkUrl,
}: {
  mix: FeaturedMixCardMix | null;
  artworkUrl: string | null;
}) {
  return (
    <section
      className="border-t border-white/10 bg-night py-16 sm:py-20"
      aria-labelledby="tlx-radio-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="tlx-radio-heading" className="section-title text-left">
              TLX Radio
            </h2>
            <p className="section-lead mx-0 text-left">
              Listen to the latest published set from The Listening Xperience.
            </p>
          </div>
          <Link
            href="/mixes"
            className="text-sm font-semibold text-zinc-200 underline-offset-4 transition hover:text-white hover:underline"
          >
            View all mixes
          </Link>
        </div>

        {mix ? (
          <div className="mx-auto mt-10 max-w-xl">
            <FeaturedMixCard mix={mix} artworkUrl={artworkUrl} />
          </div>
        ) : (
          <p className="mt-8 text-center text-sm text-zinc-400">
            No published sets are available to play yet.
          </p>
        )}
      </div>
    </section>
  );
}
