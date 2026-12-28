import { EVENT_TIME_ZONE } from "@/lib/events/event-timezone";

/** Short display date for gallery cards (e.g. Apr 30, 2026) in venue time. */
export function formatGalleryDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("en-US", {
    timeZone: EVENT_TIME_ZONE,
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}
