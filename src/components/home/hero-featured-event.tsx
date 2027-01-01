import Link from "next/link";
import { formatEventDateParts } from "@/lib/events/format-event-date";
import {
  publicEventFeaturedDj,
  publicEventLocation,
} from "@/lib/events/public-events";
import { publicMixDjName, publicMixUrl } from "@/lib/mixes/public-mix";
import type { TableRow } from "@/types/database";

type HeroEvent = Pick<
  TableRow<"events">,
  "id" | "title" | "event_date" | "location" | "description" | "flyer_image_url"
>;

type HeroMix = {
  title: string;
  dj_name: string | null;
  mix_url: string;
};

export function HeroFeaturedEvent({
  event,
  fallbackMix,
}: {
  event: HeroEvent | null;
  fallbackMix: HeroMix | null;
}) {
  if (event) {
    const flyerUrl = event.flyer_image_url?.trim() || null;
    const dateParts = formatEventDateParts(event.event_date);
    const featuredDj = publicEventFeaturedDj(event.title, event.description);
    const venue = publicEventLocation(event.location);

    return (
      <article className="ui-card grid h-full w-full overflow-hidden sm:grid-cols-[minmax(0,42%)_minmax(0,1fr)]">
        <div className="relative h-[240px] w-full bg-night-elevated sm:h-full sm:min-h-[280px]">
          {flyerUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={flyerUrl}
              alt={`${event.title} flyer`}
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full min-h-[220px] items-end p-5">
              <p className="text-2xl font-bold leading-tight text-white">{event.title}</p>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center space-y-4 p-5 sm:p-6">
          <p className="page-kicker mb-0">Next up</p>
          <div>
            <h2 className="text-2xl font-semibold leading-snug text-white">{event.title}</h2>
            {dateParts ? (
              <p className="mt-2 text-sm text-zinc-300">
                {dateParts.dateLine}
                <span className="text-zinc-400"> · {dateParts.timeLine}</span>
              </p>
            ) : null}
          </div>

          <dl className="grid gap-3 text-sm">
            {featuredDj ? (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Featured DJ
                </dt>
                <dd className="mt-1 font-medium text-white">{featuredDj}</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Venue
              </dt>
              <dd className="mt-1 font-medium text-white">{venue}</dd>
            </div>
          </dl>

          <Link
            href="/events"
            className="ui-btn-primary inline-flex w-full self-start px-5 py-2.5 sm:w-auto"
          >
            Event details
          </Link>
        </div>
      </article>
    );
  }

  if (fallbackMix) {
    const mixUrl = publicMixUrl(fallbackMix.mix_url, fallbackMix.title);
    const djName = publicMixDjName(fallbackMix.dj_name, fallbackMix.title);

    return (
      <article className="ui-card flex h-full w-full flex-col justify-between p-6 sm:p-7">
        <div className="space-y-4">
          <p className="page-kicker mb-0">Featured DJ</p>
          <h2 className="text-2xl font-semibold leading-snug text-white">
            {djName ?? fallbackMix.title}
          </h2>
          {djName ? <p className="text-sm leading-relaxed text-zinc-300">{fallbackMix.title}</p> : null}
          <p className="text-sm text-zinc-400">No upcoming event is scheduled right now.</p>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href={mixUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ui-btn-primary inline-flex items-center justify-center px-5 py-2.5"
          >
            Listen to the set
          </a>
          <Link href="/events" className="ui-btn-ghost inline-flex items-center justify-center px-5 py-2.5">
            Event details
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article className="ui-card flex h-full w-full flex-col justify-center p-6 sm:p-8">
      <p className="page-kicker mb-0">Upcoming event</p>
      <h2 className="mt-3 text-2xl font-semibold text-white">No upcoming event yet</h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-300">
        Check back soon for the next Listening Xperience night, or watch published sets in the
        meantime.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link href="/events" className="ui-btn-primary inline-flex items-center justify-center px-5 py-2.5">
          Event details
        </Link>
        <Link href="/videos" className="ui-btn-ghost inline-flex items-center justify-center px-5 py-2.5">
          Watch sets
        </Link>
      </div>
    </article>
  );
}
