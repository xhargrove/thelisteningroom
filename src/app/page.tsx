import Link from "next/link";
import { EmailSignupForm } from "@/components/email-signup-form";
import { FeaturedMixCard } from "@/components/home/featured-mix-card";
import { FeaturedVideoCard } from "@/components/home/featured-video-card";
import { HeroFeaturedEvent } from "@/components/home/hero-featured-event";
import { TlxRadioSection } from "@/components/home/tlx-radio-section";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { resolveMixArtworkMap } from "@/lib/mixes/artwork";
import { loadPublishedEmbeddedMixes } from "@/lib/mixes/load-public-mixes";
import { publicMixUrl } from "@/lib/mixes/public-mix";
import { sortVideosByDate } from "@/lib/videos/video-date";
import { uniquePublicEvents } from "@/lib/events/public-events";
import { HOME_PLATFORM_STATS } from "@/lib/home/platform-stats";

/** Refresh homepage periodically so published mix embeds stay in sync after admin changes. */
export const revalidate = 60;

export default async function HomePage() {
  const hasSupabaseConfig =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim());

  let featuredMixes:
    | {
        id: string;
        title: string;
        dj_name: string | null;
        mix_url: string;
        platform: string | null;
        artwork_url: string | null;
      }[]
    | null = null;
  let mixArtworkById: Record<string, string | null> = {};
  let featuredVideos:
    | {
        id: string;
        title: string;
        video_url: string;
        thumbnail_url: string | null;
        category: string | null;
        event_date: string | null;
        created_at: string;
      }[]
    | null = null;
  let upcomingEvent:
    | {
        id: string;
        title: string;
        event_date: string;
        location: string;
        description: string | null;
        rsvp_link: string | null;
        flyer_image_url: string | null;
      }
    | null = null;

  if (hasSupabaseConfig) {
    const supabase = await createSupabaseServerClient();
    const nowIso = new Date().toISOString();

    const [mixes, { data: videos }, { data: events }] = await Promise.all([
      loadPublishedEmbeddedMixes(supabase, 6),
      supabase
        .from("videos")
        .select("id, title, video_url, thumbnail_url, category, event_date, created_at")
        .eq("published", true)
        .order("created_at", { ascending: false }),
      supabase
        .from("events")
        .select(
          "id, title, event_date, location, description, rsvp_link, flyer_image_url, sort_order, created_at",
        )
        .gte("event_date", nowIso)
        .order("sort_order", { ascending: true })
        .order("event_date", { ascending: true })
        .limit(20),
    ]);

    featuredMixes = mixes;
    featuredVideos = sortVideosByDate(videos ?? []).slice(0, 6);
    upcomingEvent = uniquePublicEvents(events ?? [])[0] ?? null;
    mixArtworkById = await resolveMixArtworkMap(
      mixes.map((mix) => ({
        id: mix.id,
        mix_url: publicMixUrl(mix.mix_url, mix.title),
        artwork_url: mix.artwork_url,
      })),
    );
  }

  const radioMix = featuredMixes?.[0] ?? null;

  return (
    <div>
      <div className="pt-8 sm:pt-10 lg:pt-12">
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:py-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-2 lg:gap-12">
            <div className="flex flex-col justify-center space-y-7">
              <h1 className="text-[2.75rem] font-semibold leading-[0.92] tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">
                <span className="block">The Listening</span>
                <span className="mt-1 block text-zinc-400">Xperience</span>
              </h1>

              <p className="max-w-md text-pretty text-lg font-medium leading-snug text-white sm:text-xl">
                Born in Atlanta. Built for Global DJ Culture.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link href="/videos" className="home-btn gap-2 px-5 py-3">
                  <svg
                    className="h-5 w-5 shrink-0"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Watch sets
                </Link>
                <Link href="/events" className="ui-btn-ghost gap-2 rounded-[4px] px-5 py-3">
                  <svg
                    className="h-5 w-5 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden
                  >
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                  </svg>
                  View events
                </Link>
              </div>
            </div>

            <div className="flex h-full min-h-0 items-stretch">
              <HeroFeaturedEvent
                event={upcomingEvent}
                fallbackMix={featuredMixes?.[0] ?? null}
              />
            </div>
          </div>
        </section>
      </div>

      <section
        className="border-t border-white/10 bg-night-elevated py-12 sm:py-14"
        aria-labelledby="platform-stats-heading"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 id="platform-stats-heading" className="sr-only">
            Platform statistics
          </h2>
          <dl className="grid grid-cols-3 divide-x divide-white/10">
            {HOME_PLATFORM_STATS.map((stat) => (
              <div key={stat.label} className="px-3 text-center sm:px-6">
                <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-400 sm:text-xs">
                  {stat.label}
                </dt>
                <dd className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-white sm:text-4xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section
        className="border-t border-white/10 bg-night py-16 sm:py-20"
        aria-labelledby="featured-mixes-heading"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="featured-mixes-heading" className="section-title text-left">
                Featured DJ mixes
              </h2>
              <p className="section-lead mx-0 text-left">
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

          {!hasSupabaseConfig ? (
            <p className="mt-8 text-sm text-zinc-400">
              Add Supabase environment variables to load featured mixes.
            </p>
          ) : featuredMixes && featuredMixes.length > 0 ? (
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredMixes.map((mix) => (
                <li key={mix.id}>
                  <FeaturedMixCard mix={mix} artworkUrl={mixArtworkById[mix.id] ?? null} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 text-sm text-zinc-400">No featured mixes yet.</p>
          )}
        </div>
      </section>

      <section
        className="border-t border-white/10 bg-night-elevated py-16 sm:py-20"
        aria-labelledby="featured-videos-heading"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="featured-videos-heading" className="section-title text-left">
                Featured videos
              </h2>
              <p className="section-lead mx-0 text-left">
                Published clips and sets from the room.
              </p>
            </div>
            <Link
              href="/videos"
              className="text-sm font-semibold text-zinc-200 underline-offset-4 transition hover:text-white hover:underline"
            >
              View all videos
            </Link>
          </div>

          {!hasSupabaseConfig ? (
            <p className="mt-8 text-sm text-zinc-400">
              Add Supabase environment variables to load featured videos.
            </p>
          ) : featuredVideos && featuredVideos.length > 0 ? (
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredVideos.map((video) => (
                <li key={video.id}>
                  <FeaturedVideoCard video={video} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 text-sm text-zinc-400">No published videos yet.</p>
          )}
        </div>
      </section>

      <TlxRadioSection
        mix={radioMix}
        artworkUrl={radioMix ? (mixArtworkById[radioMix.id] ?? null) : null}
      />

      <EmailSignupForm />

      <section className="border-t border-white/10 bg-night py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="home-surface max-w-2xl p-6 sm:p-8">
            <h2 className="text-2xl font-semibold tracking-tight text-white">Submit your mix</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              Send your latest set to The Listening Xperience team for review.
            </p>
            <Link href="/submit-mix" className="home-btn mt-5 px-5 py-2.5">
              Submit mix
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
