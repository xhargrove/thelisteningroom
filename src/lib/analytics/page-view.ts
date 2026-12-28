export const PAGE_VIEW_VISITOR_COOKIE = "tlx_vid";

const MAX_PATH_LENGTH = 200;
const VISITOR_ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isTrackablePath(path: string): boolean {
  if (!path.startsWith("/") || path.startsWith("//")) return false;
  if (path.length > MAX_PATH_LENGTH) return false;
  if (path === "/admin" || path.startsWith("/admin/")) return false;
  if (path === "/api" || path.startsWith("/api/")) return false;
  if (path.startsWith("/_next/")) return false;
  return true;
}

export function normalizePagePath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed, "https://thelisteningroomatl.com");
    const path = url.pathname || "/";
    return isTrackablePath(path) ? path : null;
  } catch {
    return null;
  }
}

export function referrerHost(value: unknown, requestHost: string | null): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const host = new URL(trimmed).hostname.toLowerCase();
    if (!host) return null;
    if (requestHost && host === requestHost.toLowerCase()) return null;
    return host.slice(0, 200);
  } catch {
    return null;
  }
}

export function isValidVisitorId(value: string | undefined): value is string {
  return Boolean(value && VISITOR_ID_RE.test(value));
}

export function isLikelyBot(userAgent: string | null): boolean {
  if (!userAgent) return false;
  return /bot|crawler|spider|crawling|preview|slurp|facebookexternalhit/i.test(userAgent);
}
