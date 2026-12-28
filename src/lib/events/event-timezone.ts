/** Venue wall-clock time for Listening Xperience events. */
export const EVENT_TIME_ZONE = "America/New_York";

const DATETIME_LOCAL_RE =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?$/;

type ZonedParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

function readPart(
  parts: Intl.DateTimeFormatPart[],
  type: Intl.DateTimeFormatPartTypes,
): string {
  return parts.find((part) => part.type === type)?.value ?? "";
}

function getZonedParts(date: Date, timeZone: string): ZonedParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const hourRaw = Number(readPart(parts, "hour"));
  return {
    year: Number(readPart(parts, "year")),
    month: Number(readPart(parts, "month")),
    day: Number(readPart(parts, "day")),
    hour: hourRaw === 24 ? 0 : hourRaw,
    minute: Number(readPart(parts, "minute")),
    second: Number(readPart(parts, "second")),
  };
}

function getTimeZoneOffsetMs(date: Date, timeZone: string): number {
  const zoned = getZonedParts(date, timeZone);
  const asUtc = Date.UTC(
    zoned.year,
    zoned.month - 1,
    zoned.day,
    zoned.hour,
    zoned.minute,
    zoned.second,
  );
  return asUtc - date.getTime();
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Parse a datetime-local value as Atlanta wall time and return a UTC ISO string.
 * Values that already include a timezone are parsed as absolute instants.
 */
export function parseEventDateTime(value: string): string {
  const input = value.trim();
  if (!input) {
    throw new Error("Event date must be a valid date and time.");
  }

  if (/[zZ]|[+-]\d{2}:?\d{2}$/.test(input)) {
    const parsed = new Date(input);
    if (Number.isNaN(parsed.getTime())) {
      throw new Error("Event date must be a valid date and time.");
    }
    return parsed.toISOString();
  }

  const match = DATETIME_LOCAL_RE.exec(input);
  if (!match) {
    throw new Error("Event date must be a valid date and time.");
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6] ?? "0");

  let utcMs = Date.UTC(year, month - 1, day, hour, minute, second);
  for (let i = 0; i < 2; i += 1) {
    const offsetMs = getTimeZoneOffsetMs(new Date(utcMs), EVENT_TIME_ZONE);
    utcMs = Date.UTC(year, month - 1, day, hour, minute, second) - offsetMs;
  }

  const parsed = new Date(utcMs);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error("Event date must be a valid date and time.");
  }
  return parsed.toISOString();
}

/** Format a stored timestamptz for a datetime-local input in Atlanta time. */
export function toEventDateTimeLocalInput(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const zoned = getZonedParts(date, EVENT_TIME_ZONE);
  return `${zoned.year}-${pad(zoned.month)}-${pad(zoned.day)}T${pad(zoned.hour)}:${pad(zoned.minute)}`;
}
