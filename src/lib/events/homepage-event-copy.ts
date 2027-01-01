const HOMEPAGE_EVENT_DESCRIPTION_LIMIT = 180;

/** Short homepage teaser. Full event descriptions stay on the events page. */
export function homepageEventDescription(
  description: string | null | undefined,
): string | null {
  const text = description?.replace(/\s+/g, " ").trim();
  if (!text) return null;
  if (text.length <= HOMEPAGE_EVENT_DESCRIPTION_LIMIT) return text;

  const sliced = text.slice(0, HOMEPAGE_EVENT_DESCRIPTION_LIMIT);
  const lastSpace = sliced.lastIndexOf(" ");
  const excerpt = (lastSpace > 100 ? sliced.slice(0, lastSpace) : sliced).trim();
  return `${excerpt}…`;
}
