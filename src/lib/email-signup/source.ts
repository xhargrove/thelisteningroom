export const DEFAULT_SIGNUP_SOURCE = "web";

/** Lowercase `[a-z0-9-_]`, max 40 chars. Returns null when nothing usable remains. */
export function sanitizeSignupSource(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return cleaned || null;
}
