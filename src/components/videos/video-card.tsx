"use client";

import { resolveVideoArtworkUrl } from "@/lib/videos/artwork";
import {
  detectVideoPlatform,
  getYouTubeEmbedUrl,
  watchButtonLabel,
  type VideoPlatform,
} from "@/lib/videos/platform";
import {
  LazyVideoIframe,
  MUX_EMBED_ALLOW,
  YOUTUBE_EMBED_ALLOW,
} from "@/components/videos/lazy-video-iframe";
import { formatGalleryDate } from "@/lib/dates/format-gallery-date";
import { videoChronologyIso } from "@/lib/videos/video-date";
import type { TableRow } from "@/types/database";

type Video = TableRow<"videos">;

function platformShortLabel(platform: VideoPlatform): string {
  switch (platform) {
    case "youtube":
      return "YouTube";
    case "instagram":
      return "Instagram";
    case "tiktok":
      return "TikTok";
    case "mux":
      return "Mux";
    case "hosted":
      return "Upload";
    default:
      return "Link";
  }
}

export function VideoCard({ video }: { video: Video; index?: number }) {
  const platform = detectVideoPlatform(video.video_url);
  const youtubeEmbedUrl = platform === "youtube" ? getYouTubeEmbedUrl(video.video_url) : null;
  const artworkUrl = resolveVideoArtworkUrl({
    videoUrl: video.video_url,
    thumbnailUrl: video.thumbnail_url,
  });
  const watchLabel = watchButtonLabel(platform);
  const posted = formatGalleryDate(videoChronologyIso(video));
  const category = video.category?.trim();

  return (
    <article className="group relative overflow-hidden rounded-lg border border-white/10 bg-night-card transition hover:border-white/20">
      <div className="relative aspect-video overflow-hidden bg-black">
        {platform === "youtube" && youtubeEmbedUrl ? (
          <LazyVideoIframe
            embedSrc={youtubeEmbedUrl}
            title={video.title}
            posterUrl={artworkUrl}
            allow={YOUTUBE_EMBED_ALLOW}
          />
        ) : platform === "mux" ? (
          <LazyVideoIframe
            embedSrc={video.video_url}
            title={video.title}
            posterUrl={artworkUrl}
            allow={MUX_EMBED_ALLOW}
          />
        ) : platform === "hosted" ? (
          <video
            src={video.video_url}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full bg-black object-contain"
            aria-label={video.title}
          />
        ) : artworkUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={artworkUrl}
            alt={video.title}
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-night-elevated px-4 text-center">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              {platformShortLabel(platform)}
            </span>
            <span className="line-clamp-2 text-sm text-zinc-300">No thumbnail</span>
          </div>
        )}

        {posted ? (
          <div className="absolute left-4 top-4 rounded-lg border border-white/10 bg-black/80 px-3 py-1">
            <span className="text-xs text-zinc-200">{posted}</span>
          </div>
        ) : null}
      </div>

      <div className="space-y-4 p-6">
        <div className="flex flex-wrap items-center gap-2">
          {category ? (
            <span className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-200">
              {category}
            </span>
          ) : (
            <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300">
              Video
            </span>
          )}
          <span className="text-xs capitalize text-zinc-400">{platformShortLabel(platform)}</span>
        </div>

        <h2 className="text-xl font-bold text-white">{video.title}</h2>

        <a
          href={video.video_url}
          target="_blank"
          rel="noopener noreferrer"
          className="ui-btn-ghost w-full gap-2"
        >
          <svg
            className="h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden
          >
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
          {watchLabel}
        </a>
      </div>
    </article>
  );
}
