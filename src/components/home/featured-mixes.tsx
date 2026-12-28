import { LazyMixEmbed } from "@/components/mixes/lazy-mix-embed";
import { getMixEmbed, mixEmbedPlatformLabel } from "@/lib/mixes/embed";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function FeaturedMixesSection() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  ) {
    return null;
  }

  const supabase = await createSupabaseServerClient();

  const { data: mixes } = await supabase
    .from("embedded_mixes")
    .select("id, title, dj_name, mix_url, platform")
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(12);

  if (!mixes?.length) {
    return null;
  }

  return (
    <section
      className="border-t border-accent-dim/25 bg-night-elevated/80 py-14 sm:py-16"
      aria-labelledby="featured-mixes-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2
          id="featured-mixes-heading"
          className="text-center text-2xl font-bold tracking-tight text-white sm:text-3xl"
        >
          Featured mixes
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-center text-sm text-zinc-400">
          Curated sets from Mixcloud, SoundCloud, and more.
        </p>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mixes.map((mix) => {
            const embed = getMixEmbed(mix.mix_url);
            const platformLabel = mix.platform?.trim()
              ? mixEmbedPlatformLabel(mix.platform)
              : embed.label;
            return (
              <li key={mix.id}>
                <article className="flex h-full flex-col rounded-xl border border-accent-dim/25 bg-night-card/80 p-5">
                  {embed.embedSrc ? (
                    <div className="mb-4 overflow-hidden rounded-lg border border-white/10 bg-black/30">
                      <LazyMixEmbed
                        embedSrc={embed.embedSrc}
                        title={mix.title}
                        allow={embed.allow}
                        height={embed.height}
                        platformLabel={platformLabel}
                      />
                    </div>
                  ) : null}
                  <p className="text-xs font-medium uppercase tracking-wider text-accent-muted">
                    {platformLabel}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold leading-snug text-white">{mix.title}</h3>
                  {mix.dj_name?.trim() ? (
                    <p className="mt-1 text-sm text-zinc-400">{mix.dj_name}</p>
                  ) : null}
                  <div className="mt-5 mt-auto pt-2">
                    <a
                      href={mix.mix_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-black transition hover:bg-yellow-300"
                    >
                      Open mix
                    </a>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
