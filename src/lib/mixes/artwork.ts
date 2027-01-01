import { detectMixEmbedPlatform } from "@/lib/mixes/embed";
import { getYouTubePosterUrl, getYouTubeVideoId } from "@/lib/videos/platform";

type OEmbedResponse = {
  thumbnail_url?: string;
  image?: string;
};

function cleanHttpUrl(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return trimmed;
  } catch {
    return null;
  }
}

function oEmbedEndpoint(mixUrl: string): string | null {
  const platform = detectMixEmbedPlatform(mixUrl);
  const encoded = encodeURIComponent(mixUrl);
  if (platform === "mixcloud") {
    return `https://www.mixcloud.com/oembed/?format=json&url=${encoded}`;
  }
  if (platform === "soundcloud") {
    return `https://soundcloud.com/oembed?format=json&url=${encoded}`;
  }
  return null;
}

async function fetchOEmbedArtwork(mixUrl: string): Promise<string | null> {
  const endpoint = oEmbedEndpoint(mixUrl);
  if (!endpoint) return null;

  try {
    const response = await fetch(endpoint, {
      next: { revalidate: 3600 },
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return null;
    const data = (await response.json()) as OEmbedResponse;
    return cleanHttpUrl(data.thumbnail_url) ?? cleanHttpUrl(data.image);
  } catch {
    return null;
  }
}

/** Prefer stored artwork, then platform thumbnails from Mixcloud, SoundCloud, or YouTube. */
export async function resolveMixArtworkUrl(options: {
  mixUrl: string;
  artworkUrl?: string | null;
}): Promise<string | null> {
  const stored = cleanHttpUrl(options.artworkUrl);
  if (stored) return stored;

  const platform = detectMixEmbedPlatform(options.mixUrl);
  if (platform === "youtube") {
    const videoId = getYouTubeVideoId(options.mixUrl);
    return videoId ? getYouTubePosterUrl(videoId) : null;
  }

  return fetchOEmbedArtwork(options.mixUrl);
}

export async function resolveMixArtworkMap(
  mixes: Array<{ id: string; mix_url: string; artwork_url?: string | null }>,
): Promise<Record<string, string | null>> {
  const entries = await Promise.all(
    mixes.map(async (mix) => [mix.id, await resolveMixArtworkUrl({
      mixUrl: mix.mix_url,
      artworkUrl: mix.artwork_url,
    })] as const),
  );
  return Object.fromEntries(entries);
}
