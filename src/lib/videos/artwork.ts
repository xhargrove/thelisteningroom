import { sanitizePublicUrl } from "@/lib/photos/media-urls";
import {
  detectVideoPlatform,
  getYouTubePosterUrl,
  getYouTubeVideoId,
} from "@/lib/videos/platform";

/** Prefer a stored thumbnail, then the YouTube poster when the video is hosted there. */
export function resolveVideoArtworkUrl(options: {
  videoUrl: string;
  thumbnailUrl?: string | null;
}): string | null {
  const stored = options.thumbnailUrl?.trim()
    ? sanitizePublicUrl(options.thumbnailUrl)
    : "";
  if (stored) return stored;

  if (detectVideoPlatform(options.videoUrl) === "youtube") {
    const videoId = getYouTubeVideoId(options.videoUrl);
    return videoId ? getYouTubePosterUrl(videoId) : null;
  }

  return null;
}
