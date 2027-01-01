import Link from "next/link";
import { EmailSignupForm } from "@/components/email-signup-form";
import { FeaturedMixCard } from "@/components/home/featured-mix-card";
import { FeaturedVideoCard } from "@/components/home/featured-video-card";
import { HeroFeaturedEvent } from "@/components/home/hero-featured-event";
import { formatEventDate } from "@/lib/events/format-event-date";
import { TLX_SOCIAL_LINKS } from "@/lib/social-links";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { resolveMixArtworkMap } from "@/lib/mixes/artwork";
import { loadPublishedEmbeddedMixes } from "@/lib/mixes/load-public-mixes";
import { publicMixUrl } from "@/lib/mixes/public-mix";
import { sortVideosByDate } from "@/lib/videos/video-date";
import {
  publicEventLocation,
  publicEventRsvpLink,
  uniquePublicEvents,
} from "@/lib/events/public-events";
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

  const upcomingEventRsvp = upcomingEvent ? publicEventRsvpLink(upcomingEvent.rsvp_link) : null;

  return (
    <div>
      <div className="pt-6 sm:pt-8 lg:pt-10">
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
          <div className="grid items-stretch gap-8 lg:grid-cols-2 lg:gap-10">
            <div className="space-y-6">
              <p className="page-kicker mb-0">Atlanta&apos;s premier DJ showcase</p>

              <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                <span className="block">The Listening</span>
                <span className="mt-1 block text-zinc-300">Xperience</span>
              </h1>

              <p className="max-w-lg text-pretty text-base leading-relaxed text-zinc-300 sm:text-lg">
                Where Atlanta&apos;s finest DJs showcase their craft. Curated by Big X — experience
                electrifying sets and discover your next favorite artist.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link href="/videos" className="ui-btn-primary gap-2 px-5 py-3">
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
                <Link href="/events" className="ui-btn-ghost gap-2 px-5 py-3">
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
                  Upcoming events
                </Link>
              </div>

              <dl className="grid grid-cols-3 gap-3 border-t border-white/10 pt-6">
                {HOME_PLATFORM_STATS.map((stat) => (
                  <div key={stat.label} className="panel-subtle px-3 py-3 sm:px-4">
                    <dt className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                      {stat.label}
                    </dt>
                    <dd className="mt-1 text-2xl font-bold tabular-nums text-white sm:text-3xl">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div>
                <Link
                  href="/submit-mix"
                  className="text-sm font-semibold text-zinc-200 underline-offset-4 transition hover:text-white hover:underline"
                >
                  Submit a mix for review →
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
        className="border-t border-white/10 bg-night-elevated py-14 sm:py-16"
        aria-labelledby="featured-mixes-heading"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-end sm:justify-between sm:text-left">
            <div>
              <h2 id="featured-mixes-heading" className="section-title sm:text-left">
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

          {!hasSupabaseConfig ? (
            <p className="mt-8 text-center text-sm text-zinc-400">
              Add Supabase environment variables to load featured mixes.
            </p>
          ) : featuredMixes && featuredMixes.length > 0 ? (
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredMixes.map((mix) => (
                <li key={mix.id}>
                  <FeaturedMixCard mix={mix} artworkUrl={mixArtworkById[mix.id] ?? null} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 text-center text-sm text-zinc-400">No featured mixes yet.</p>
          )}
        </div>
      </section>

      <section
        className="border-t border-white/10 bg-night py-14 sm:py-16"
        aria-labelledby="featured-videos-heading"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-end sm:justify-between sm:text-left">
            <div>
              <h2 id="featured-videos-heading" className="section-title sm:text-left">
                Featured videos
              </h2>
              <p className="section-lead sm:mx-0 sm:text-left">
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
            <p className="mt-8 text-center text-sm text-zinc-400">
              Add Supabase environment variables to load featured videos.
            </p>
          ) : featuredVideos && featuredVideos.length > 0 ? (
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredVideos.map((video) => (
                <li key={video.id}>
                  <FeaturedVideoCard video={video} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 text-center text-sm text-zinc-400">No published videos yet.</p>
          )}
        </div>
      </section>

      <section
        className="border-t border-white/10 bg-night-elevated py-14 sm:py-16"
        aria-labelledby="upcoming-event-heading"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 id="upcoming-event-heading" className="section-title text-center">
            Upcoming event
          </h2>

          {!hasSupabaseConfig ? (
            <p className="mt-8 text-center text-sm text-zinc-400">
              Add Supabase environment variables to load upcoming events.
            </p>
          ) : upcomingEvent ? (
            <article className="panel mx-auto mt-8 max-w-2xl p-6 sm:p-7">
              {upcomingEvent.flyer_image_url?.trim() ? (
                <div className="mb-6 overflow-hidden rounded-lg border border-white/10 bg-black/30">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={upcomingEvent.flyer_image_url.trim()}
                    alt={`${upcomingEvent.title} flyer`}
                    className="mx-auto aspect-[9/16] h-auto w-full max-w-sm object-cover"
                    loading="lazy"
                  />
                </div>
              ) : null}
              <time className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                {formatEventDate(upcomingEvent.event_date)}
              </time>
              <h3 className="mt-2 text-2xl font-semibold text-white">{upcomingEvent.title}</h3>
              <p className="mt-2 text-sm font-medium text-zinc-200">
                {publicEventLocation(upcomingEvent.location)}
              </p>
              {upcomingEvent.description?.trim() ? (
                <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                  {upcomingEvent.description}
                </p>
              ) : null}
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                {upcomingEventRsvp ? (
                  <a
                    href={upcomingEventRsvp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ui-btn-primary inline-flex items-center justify-center px-5 py-2.5"
                  >
                    RSVP
                  </a>
                ) : null}
                <Link
                  href="/events"
                  className="ui-btn-ghost inline-flex items-center justify-center px-5 py-2.5"
                >
                  View all events
                </Link>
              </div>
            </article>
          ) : (
            <p className="mt-8 text-center text-sm text-zinc-400">No upcoming events yet.</p>
          )}
        </div>
      </section>

      <EmailSignupForm />

      <section className="border-t border-white/10 bg-night py-14 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-5 px-4 sm:grid-cols-2 sm:px-6">
          <article className="panel-subtle p-6">
            <h2 className="text-2xl font-semibold text-white">Submit your mix</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              Send your latest set to The Listening Xperience team for review.
            </p>
            <Link
              href="/submit-mix"
              className="ui-btn-primary mt-5 inline-flex items-center justify-center px-5 py-2.5"
            >
              Submit mix
            </Link>
          </article>

          <article className="panel-subtle p-6">
            <h2 className="text-2xl font-semibold text-white">Follow us</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              Stay tuned for drops, event announcements, and room highlights.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={TLX_SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="ui-btn-ghost inline-flex items-center justify-center px-4 py-2"
              >
                Instagram
              </a>
              <a
                href={TLX_SOCIAL_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="ui-btn-ghost inline-flex items-center justify-center px-4 py-2"
              >
                YouTube
              </a>
              <a
                href={TLX_SOCIAL_LINKS.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="ui-btn-ghost inline-flex items-center justify-center px-4 py-2"
              >
                TikTok
              </a>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
