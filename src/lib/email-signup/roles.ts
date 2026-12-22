export const EMAIL_ROLE_OPTIONS = [
  "Fan",
  "DJ",
  "Artist",
  "Music Pro",
  "Sponsor",
] as const;

export type EmailRole = (typeof EMAIL_ROLE_OPTIONS)[number];

export const EMAIL_INTEREST_OPTIONS = [
  "House",
  "Hip-Hop",
  "R&B",
  "Afrobeats",
  "Live events",
  "DJ nights",
] as const;

export type EmailInterest = (typeof EMAIL_INTEREST_OPTIONS)[number];
