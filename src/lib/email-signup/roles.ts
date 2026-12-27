export const EMAIL_ROLE_OPTIONS = [
  "TLX Guest",
  "DJ",
  "Artist",
  "Music Pro",
  "Sponsor",
] as const;

export type EmailRole = (typeof EMAIL_ROLE_OPTIONS)[number];

const LEGACY_EMAIL_ROLES: Record<string, EmailRole> = {
  Fan: "TLX Guest",
};

/** Maps stored or submitted roles onto the current list, including the old Fan label. */
export function normalizeEmailRole(value: string): EmailRole | null {
  const trimmed = value.trim();
  if ((EMAIL_ROLE_OPTIONS as readonly string[]).includes(trimmed)) {
    return trimmed as EmailRole;
  }
  return LEGACY_EMAIL_ROLES[trimmed] ?? null;
}

export function formatEmailRole(value: string | null | undefined): string {
  if (!value) return "—";
  return normalizeEmailRole(value) ?? value;
}

export const EMAIL_INTEREST_OPTIONS = [
  "House",
  "Hip-Hop",
  "R&B",
  "Afrobeats",
  "Live events",
  "DJ nights",
] as const;

export type EmailInterest = (typeof EMAIL_INTEREST_OPTIONS)[number];
