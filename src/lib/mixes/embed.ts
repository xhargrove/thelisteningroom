import { getYouTubeEmbedUrl } from "@/lib/videos/platform";

export type MixEmbedPlatform = "mixcloud" | "soundcloud" | "youtube" | "unknown";

export type MixEmbed = {
  platform: MixEmbedPlatform;
  label: string;
  embedSrc: string | null;
  height: number;
  allow: string;
};

const MIXCLOUD_ALLOW = "encrypted-media; fullscreen; autoplay; idle-detection; speaker-selection; web-share";
const SOUNDCLOUD_ALLOW = "autoplay";
const YOUTUBE_ALLOW =
  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";

function hostOf(url: URL): string {
  return url.hostname.replace(/^www\./, "").toLowerCase();
}

export function detectMixEmbedPlatform(inputUrl: string): MixEmbedPlatform {
  try {
    const url = new URL(inputUrl.trim());
    const host = hostOf(url);
    if (host === "mixcloud.com" || host.endsWith(".mixcloud.com")) {
      return "mixcloud";
    }
    if (host === "soundcloud.com" || host.endsWith(".soundcloud.com") || host === "snd.sc") {
      return "soundcloud";
    }
    if (host === "youtu.be" || host === "youtube.com" || host === "m.youtube.com") {
      return "youtube";
    }
  } catch {
    return "unknown";
  }
  return "unknown";
}

export function mixEmbedPlatformLabel(platform: MixEmbedPlatform | string | null | undefined): string {
  switch (platform?.trim().toLowerCase()) {
    case "mixcloud":
      return "Mixcloud";
    case "soundcloud":
      return "SoundCloud";
    case "youtube":
      return "YouTube";
    default:
      return platform?.trim() ? platform.trim() : "Mix";
  }
}

function mixcloudFeedPath(url: URL): string | null {
  const host = hostOf(url);
  if (host === "player-widget.mixcloud.com" || url.pathname.includes("/widget/iframe")) {
    const feed = url.searchParams.get("feed");
    if (!feed) return null;
    try {
      const decoded = decodeURIComponent(feed);
      if (decoded.startsWith("http")) {
        return new URL(decoded).pathname;
      }
      return decoded.startsWith("/") ? decoded : `/${decoded}`;
    } catch {
      return feed.startsWith("/") ? feed : `/${feed}`;
    }
  }

  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length === 0) return null;
  return `/${parts.join("/")}/`;
}

function getMixcloudEmbedUrl(inputUrl: string): string | null {
  try {
    const url = new URL(inputUrl.trim());
    const feed = mixcloudFeedPath(url);
    if (!feed) return null;
    return `https://www.mixcloud.com/widget/iframe/?hide_cover=1&feed=${encodeURIComponent(feed)}`;
  } catch {
    return null;
  }
}

function getSoundCloudEmbedUrl(inputUrl: string): string | null {
  try {
    const url = new URL(inputUrl.trim());
    const host = hostOf(url);
    if (host === "w.soundcloud.com" || url.pathname.startsWith("/player")) {
      const nested = url.searchParams.get("url");
      if (!nested) return null;
      return `https://w.soundcloud.com/player/?url=${encodeURIComponent(nested)}&color=%23ff5500&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`;
    }
    return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url.toString())}&color=%23ff5500&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`;
  } catch {
    return null;
  }
}

/** Build an iframe src for Mixcloud, SoundCloud, or YouTube mix URLs. */
export function getMixEmbed(inputUrl: string): MixEmbed {
  const platform = detectMixEmbedPlatform(inputUrl);
  const label = mixEmbedPlatformLabel(platform);

  if (platform === "mixcloud") {
    return {
      platform,
      label,
      embedSrc: getMixcloudEmbedUrl(inputUrl),
      height: 120,
      allow: MIXCLOUD_ALLOW,
    };
  }

  if (platform === "soundcloud") {
    return {
      platform,
      label,
      embedSrc: getSoundCloudEmbedUrl(inputUrl),
      height: 166,
      allow: SOUNDCLOUD_ALLOW,
    };
  }

  if (platform === "youtube") {
    return {
      platform,
      label,
      embedSrc: getYouTubeEmbedUrl(inputUrl),
      height: 0,
      allow: YOUTUBE_ALLOW,
    };
  }

  return {
    platform: "unknown",
    label,
    embedSrc: null,
    height: 0,
    allow: "",
  };
}
