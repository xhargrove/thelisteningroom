import Link from "next/link";
import { FeaturedMixCard } from "@/components/home/featured-mix-card";
import { resolveMixArtworkMap } from "@/lib/mixes/artwork";
import { loadPublishedEmbeddedMixes } from "@/lib/mixes/load-public-mixes";
import { publicMixUrl } from "@/lib/mixes/public-mix";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function FeaturedMixesSection() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  ) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const mixes = await loadPublishedEmbeddedMixes(supabase, 6);

  if (!mixes.length) {
    return null;
  }

  const artworkById = await resolveMixArtworkMap(
    mixes.map((mix) => ({
      id: mix.id,
      mix_url: publicMixUrl(mix.mix_url, mix.title),
      artwork_url: mix.artwork_url,
    })),
  );

  return (
    <section
      className="border-t border-white/10 bg-night-elevated py-14 sm:py-16"
      aria-labelledby="featured-mixes-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-end sm:justify-between sm:text-left">
          <div>
            <h2
              id="featured-mixes-heading"
              className="section-title sm:text-left"
            >
              Featured DJ mixes
            </h2>
            <p className="section-lead sm:mx-0 sm:text-left">
              Handpicked sets from Mixcloud, SoundCloud, and more.
            </p>
          </div>
          <Link
            href="/mixes"
            className="text-sm font-semibold text-zinc-200 underline-offset-4 transition hover:text-white hover:underline"
          >
            View all mixes
          </Link>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mixes.map((mix) => (
            <li key={mix.id}>
              <FeaturedMixCard mix={mix} artworkUrl={artworkById[mix.id] ?? null} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
