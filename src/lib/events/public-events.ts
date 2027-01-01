import { EVENT_TIME_ZONE } from "@/lib/events/event-timezone";

const SOCIAL_RSVP_HOSTS = [
  "instagram.com",
  "instagr.am",
  "tiktok.com",
  "facebook.com",
  "fb.com",
  "youtube.com",
  "youtu.be",
  "twitter.com",
  "x.com",
  "threads.net",
];

type PublicEventLike = {
  id: string;
  title: string;
  event_date: string;
  location: string;
  flyer_image_url?: string | null;
  created_at?: string;
};

function hostOf(url: URL): string {
  return url.hostname.replace(/^www\./, "").toLowerCase();
}

function atlantaDateKey(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: EVENT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function normalizeVenueKey(location: string): string {
  return publicEventLocation(location).trim().toLowerCase();
}

function isGenericOpenNightTitle(title: string): boolean {
  const normalized = title.trim().toLowerCase().replace(/\s+/g, " ");
  return (
    normalized === "open" ||
    normalized === "the listening room" ||
    normalized === "the listening room · open" ||
    normalized === "the listening room - open"
  );
}

function isGenericEventTitle(title: string): boolean {
  const normalized = title.trim().toLowerCase().replace(/\s+/g, " ");
  return (
    isGenericOpenNightTitle(title) ||
    normalized.includes("listening xperience") ||
    normalized.includes("listening room") ||
    normalized.includes("anniversary")
  );
}

function formatFeaturedDjName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function preferPublicEvent<T extends PublicEventLike>(current: T, candidate: T): T {
  const currentFlyer = Boolean(current.flyer_image_url?.trim());
  const candidateFlyer = Boolean(candidate.flyer_image_url?.trim());
  if (candidateFlyer !== currentFlyer) {
    return candidateFlyer ? candidate : current;
  }
  if (candidate.title.trim().length !== current.title.trim().length) {
    return candidate.title.trim().length > current.title.trim().length ? candidate : current;
  }
  const currentCreated = current.created_at ?? "";
  const candidateCreated = candidate.created_at ?? "";
  if (candidateCreated && currentCreated && candidateCreated < currentCreated) {
    return candidate;
  }
  return current;
}

/** Canonical public venue spelling. Stored records stay unchanged. */
export function publicEventLocation(location: string): string {
  return location.replace(/Smith['’]s Old Bar/gi, "Smith's Olde Bar");
}

/**
 * Ticket/RSVP URLs only. Social posts and profile links are announcements,
 * not admission pages.
 */
export function publicEventRsvpLink(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    const host = hostOf(url);
    if (SOCIAL_RSVP_HOSTS.some((social) => host === social || host.endsWith(`.${social}`))) {
      return null;
    }
    return trimmed;
  } catch {
    return null;
  }
}

export function publicEventDedupeKey(event: PublicEventLike): string {
  const title = isGenericOpenNightTitle(event.title)
    ? "open-night"
    : event.title.trim().toLowerCase().replace(/\s+/g, " ");
  return `${atlantaDateKey(event.event_date)}|${normalizeVenueKey(event.location)}|${title}`;
}

/**
 * Featured DJ for a public event. Events have no DJ column, so the name comes
 * from the stored title or description when those records identify a DJ.
 */
export function publicEventFeaturedDj(
  title: string,
  description?: string | null,
): string | null {
  const trimmedTitle = title.trim();
  const titleDj = trimmedTitle.match(/^(DJ\s+.+)$/i);
  if (titleDj?.[1]) {
    return formatFeaturedDjName(titleDj[1]);
  }

  if (trimmedTitle && !isGenericEventTitle(trimmedTitle) && trimmedTitle.split(/\s+/).length <= 4) {
    return formatFeaturedDjName(trimmedTitle);
  }

  const fromDescription = description
    ?.trim()
    .match(/\b(DJ\s+[A-Za-z0-9][A-Za-z0-9.'’\-]*(?:\s+[A-Za-z0-9.'’\-]+){0,3})/i);
  if (fromDescription?.[1]) {
    return formatFeaturedDjName(fromDescription[1]);
  }

  return null;
}

/** Keep one public listing per night while leaving every stored event row intact. */
export function uniquePublicEvents<T extends PublicEventLike>(events: T[]): T[] {
  const chosen = new Map<string, T>();
  const order: string[] = [];

  for (const event of events) {
    const key = publicEventDedupeKey(event);
    const existing = chosen.get(key);
    if (!existing) {
      chosen.set(key, event);
      order.push(key);
      continue;
    }
    chosen.set(key, preferPublicEvent(existing, event));
  }

  return order.map((key) => chosen.get(key)!);
}
