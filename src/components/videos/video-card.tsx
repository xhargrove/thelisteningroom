"use client";

import { ArtworkImage } from "@/components/media/artwork-image";
import { resolveVideoArtworkUrl } from "@/lib/videos/artwork";
import { detectVideoPlatform, getYouTubeEmbedUrl } from "@/lib/videos/platform";
import {
  LazyVideoIframe,
  MUX_EMBED_ALLOW,
  YOUTUBE_EMBED_ALLOW,
} from "@/components/videos/lazy-video-iframe";
import { formatGalleryDate } from "@/lib/dates/format-gallery-date";
import { publicVideoDjName } from "@/lib/mixes/public-mix";
import { videoChronologyIso } from "@/lib/videos/video-date";
import type { TableRow } from "@/types/database";

type Video = TableRow<"videos">;

export function VideoCard({ video }: { video: Video; index?: number }) {
  const platform = detectVideoPlatform(video.video_url);
  const youtubeEmbedUrl = platform === "youtube" ? getYouTubeEmbedUrl(video.video_url) : null;
  const artworkUrl = resolveVideoArtworkUrl({
    videoUrl: video.video_url,
    thumbnailUrl: video.thumbnail_url,
  });
  const posted = formatGalleryDate(videoChronologyIso(video));
  const category = video.category?.trim();
  const djName = publicVideoDjName(video.title);

  return (
    <article className="panel-subtle flex h-full flex-col overflow-hidden">
      <div className="relative">
        {platform === "youtube" && youtubeEmbedUrl ? (
          <LazyVideoIframe
            embedSrc={youtubeEmbedUrl}
            title={video.title}
            posterUrl={artworkUrl}
            allow={YOUTUBE_EMBED_ALLOW}
            fallbackLabel={djName}
          />
        ) : platform === "mux" ? (
          <LazyVideoIframe
            embedSrc={video.video_url}
            title={video.title}
            posterUrl={artworkUrl}
            allow={MUX_EMBED_ALLOW}
            fallbackLabel={djName}
          />
        ) : platform === "hosted" ? (
          <video
            src={video.video_url}
            controls
            playsInline
            preload="metadata"
            className="aspect-video h-full w-full bg-black object-contain"
            aria-label={video.title}
          />
        ) : artworkUrl ? (
          <ArtworkImage src={artworkUrl} fallbackLabel={djName ?? video.title} />
        ) : (
          <div className="flex aspect-video items-end bg-night-elevated p-4">
            <p className="text-lg font-semibold text-white">{djName ?? video.title}</p>
          </div>
        )}

        {posted ? (
          <div className="absolute left-4 top-4 rounded-lg border border-white/10 bg-black/80 px-3 py-1">
            <span className="text-xs text-zinc-200">{posted}</span>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {djName ? (
          <p className="text-lg font-semibold tracking-tight text-white">{djName}</p>
        ) : null}
        <h2
          className={`line-clamp-3 text-sm leading-relaxed text-zinc-300 ${djName ? "mt-1" : ""}`}
          title={video.title}
        >
          {video.title}
        </h2>
        {category ? (
          <p className="mt-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
            {category}
          </p>
        ) : null}
        <div className="mt-auto pt-4">
          <a
            href={video.video_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-zinc-200 underline-offset-4 transition hover:text-white hover:underline"
          >
            Watch
          </a>
        </div>
      </div>
    </article>
  );
}
