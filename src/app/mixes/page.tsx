import type { Metadata } from "next";
import { FeaturedMixCard } from "@/components/home/featured-mix-card";
import { PageHeader } from "@/components/ui/page-header";
import { resolveMixArtworkMap } from "@/lib/mixes/artwork";
import { loadPublishedEmbeddedMixes } from "@/lib/mixes/load-public-mixes";
import { publicMixUrl } from "@/lib/mixes/public-mix";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { hasSupabasePublicConfig } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Mixes",
};

export const revalidate = 60;

export default async function MixesPage() {
  if (!hasSupabasePublicConfig()) {
    return (
      <div className="min-h-[60vh] pt-12 sm:pt-14 lg:pt-16">
        <div className="page-wrap">
          <PageHeader
            kicker="Mix archive"
            title="DJ mixes"
            description="Listen to published sets from The Listening Xperience."
          />
          <p className="mx-auto max-w-xl text-center text-zinc-300">
            Add Supabase environment variables to load mixes from the database.
          </p>
        </div>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const mixes = await loadPublishedEmbeddedMixes(supabase);
  const artworkById = await resolveMixArtworkMap(
    mixes.map((mix) => ({
      id: mix.id,
      mix_url: publicMixUrl(mix.mix_url, mix.title),
      artwork_url: mix.artwork_url,
    })),
  );

  return (
    <div className="min-h-[60vh] pt-12 sm:pt-14 lg:pt-16">
      <div className="page-wrap">
        <PageHeader
          kicker="Mix archive"
          title="DJ mixes"
          description="Listen to published sets from Mixcloud, SoundCloud, and YouTube."
        />

        {mixes.length === 0 ? (
          <p className="text-center text-sm text-zinc-400">No published mixes yet.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mixes.map((mix) => (
              <li key={mix.id}>
                <FeaturedMixCard mix={mix} artworkUrl={artworkById[mix.id] ?? null} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
