import { EVENT_TIME_ZONE } from "@/lib/events/event-timezone";
import {
  parsePhotoEventDate,
  parseStoredPhotoEventDate,
  todayPhotoEventDateInput,
} from "@/lib/photos/photo-date";

export type VideoDateSource = {
  id: string;
  title: string;
  event_date?: string | null;
  created_at: string;
};

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function calendarDateToIso(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}T16:00:00.000Z`;
}

/** Require a YYYY-MM-DD video date from the admin form. */
export function requireVideoEventDate(value: FormDataEntryValue | string | null | undefined): string {
  const raw = typeof value === "string" ? value.trim() : "";
  const parsed = parseStoredPhotoEventDate(raw);
  if (!parsed) {
    throw new Error("Set a valid video date.");
  }
  return `${parsed.year}-${pad2(parsed.month)}-${pad2(parsed.day)}`;
}

/** Today's calendar date in the venue timezone, for the admin date input default. */
export function todayVideoEventDateInput(): string {
  return todayPhotoEventDateInput();
}

/** Value for an admin `<input type="date">`. */
export function videoEventDateInputValue(video: VideoDateSource): string {
  const stored = parseStoredPhotoEventDate(video.event_date);
  if (stored) {
    return `${stored.year}-${pad2(stored.month)}-${pad2(stored.day)}`;
  }

  const parsed = parsePhotoEventDate(video.title);
  if (parsed) {
    return `${parsed.year}-${pad2(parsed.month)}-${pad2(parsed.day)}`;
  }

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: EVENT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(video.created_at));
}

/**
 * Instant used for video order and the date shown on a video card.
 * Prefer the admin-set date, then a date written in the title, then upload time.
 */
export function videoChronologyIso(video: VideoDateSource): string {
  const stored = parseStoredPhotoEventDate(video.event_date);
  if (stored) {
    return calendarDateToIso(stored.year, stored.month, stored.day);
  }

  const parsed = parsePhotoEventDate(video.title);
  if (parsed) {
    return calendarDateToIso(parsed.year, parsed.month, parsed.day);
  }

  return video.created_at;
}

/** Newest event date first, with id as a stable tiebreaker. */
export function sortVideosByDate<T extends VideoDateSource>(videos: T[]): T[] {
  return [...videos].sort((a, b) => {
    const byDate = videoChronologyIso(b).localeCompare(videoChronologyIso(a));
    if (byDate !== 0) return byDate;
    return b.id.localeCompare(a.id);
  });
}
