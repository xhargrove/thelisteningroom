import { EVENT_TIME_ZONE } from "@/lib/events/event-timezone";

const TITLE_DATE_RE = /\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})\b/;
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})/;

export type PhotoDateSource = {
  id: string;
  title: string;
  caption: string | null;
  event_date?: string | null;
  created_at: string;
};

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

function calendarDateToIso(year: number, month: number, day: number): string {
  // Noon UTC keeps the calendar day stable in America/New_York.
  return `${year}-${pad2(month)}-${pad2(day)}T16:00:00.000Z`;
}

/** Parse a stored YYYY-MM-DD photo date. */
export function parseStoredPhotoEventDate(
  value: string | null | undefined,
): { year: number; month: number; day: number } | null {
  const match = value?.trim().match(ISO_DATE_RE);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!isValidCalendarDate(year, month, day)) return null;
  return { year, month, day };
}

/** Parse a US-style event date from a photo title or caption, such as 7-7-2026 or 4-28-26. */
export function parsePhotoEventDate(
  text: string | null | undefined,
): { year: number; month: number; day: number } | null {
  const match = text?.match(TITLE_DATE_RE);
  if (!match) return null;

  const month = Number(match[1]);
  const day = Number(match[2]);
  let year = Number(match[3]);
  if (year < 100) year += 2000;

  if (!isValidCalendarDate(year, month, day)) return null;
  return { year, month, day };
}

/** Require a YYYY-MM-DD photo date from the admin form. */
export function requirePhotoEventDate(value: FormDataEntryValue | string | null): string {
  const raw = typeof value === "string" ? value.trim() : "";
  const parsed = parseStoredPhotoEventDate(raw);
  if (!parsed) {
    throw new Error("Set a valid photo date.");
  }
  return `${parsed.year}-${pad2(parsed.month)}-${pad2(parsed.day)}`;
}

/** Today's calendar date in the venue timezone, for the admin date input default. */
export function todayPhotoEventDateInput(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: EVENT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** Value for an admin `<input type="date">`. */
export function photoEventDateInputValue(post: PhotoDateSource): string {
  const stored = parseStoredPhotoEventDate(post.event_date);
  if (stored) {
    return `${stored.year}-${pad2(stored.month)}-${pad2(stored.day)}`;
  }

  const parsed = parsePhotoEventDate(post.title) ?? parsePhotoEventDate(post.caption);
  if (parsed) {
    return `${parsed.year}-${pad2(parsed.month)}-${pad2(parsed.day)}`;
  }

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: EVENT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(post.created_at));
}

/**
 * Instant used for gallery order and the date shown on a photo card.
 * Prefer the admin-set date, then a date written in the title or caption, then upload time.
 */
export function photoPostChronologyIso(post: PhotoDateSource): string {
  const stored = parseStoredPhotoEventDate(post.event_date);
  if (stored) {
    return calendarDateToIso(stored.year, stored.month, stored.day);
  }

  const parsed = parsePhotoEventDate(post.title) ?? parsePhotoEventDate(post.caption);
  if (parsed) {
    return calendarDateToIso(parsed.year, parsed.month, parsed.day);
  }

  return post.created_at;
}

/** Newest event date first, with id as a stable tiebreaker. */
export function sortPhotoPostsByDate<T extends PhotoDateSource>(posts: T[]): T[] {
  return [...posts].sort((a, b) => {
    const byDate = photoPostChronologyIso(b).localeCompare(photoPostChronologyIso(a));
    if (byDate !== 0) return byDate;
    return b.id.localeCompare(a.id);
  });
}
