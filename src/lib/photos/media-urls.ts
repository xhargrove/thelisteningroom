import type { Json } from "@/types/database";

/** Admin guidance; media_urls accepts any valid URL (legacy album links keep working). */
export const DIRECT_IMAGE_URL_REQUIREMENT =
  "Share or album links still save. Upload a photo to showcase that link on /photos, or paste direct image URLs (.jpg, .png, .webp, .gif, .avif).";

/** Extra context for Google Photos-style URLs. */
export const PHOTO_GALLERY_LINK_EXPLAINER =
  "Album links (e.g. photos.app.goo.gl) stay as the Open photo link. Upload a cover photo so the gallery tile shows an image instead of the placeholder.";

/** Strip paste artifacts such as a trailing "(optional)" without changing stored rows. */
export function sanitizePublicUrl(value: string): string {
  return value
    .trim()
    .replace(/%20\(optional\)$/i, "")
    .replace(/\s*\(optional\)\s*$/i, "")
    .trim();
}

export function coercePhotoUrls(value: Json): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => (typeof entry === "string" ? sanitizePublicUrl(entry) : ""))
    .filter((entry) => entry.length > 0);
}

export function urlsToTextarea(urls: string[]): string {
  return urls.join("\n");
}

export function isDirectImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return /\.(jpg|jpeg|png|webp|gif|avif)$/i.test(parsed.pathname.toLowerCase());
  } catch {
    return false;
  }
}

/** Prefer the post link, then a gallery/share URL, then the first media URL. */
export function photoPostOpenLink(linkUrl: string | null | undefined, mediaUrls: string[]): string | null {
  const postLink = linkUrl ? sanitizePublicUrl(linkUrl) : "";
  if (postLink) return postLink;
  const shareLink = mediaUrls.find((url) => !isDirectImageUrl(url));
  if (shareLink) return shareLink;
  return mediaUrls[0]?.trim() || null;
}
