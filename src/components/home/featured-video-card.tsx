import { ArtworkImage } from "@/components/media/artwork-image";
import { LazyVideoIframe, YOUTUBE_EMBED_ALLOW } from "@/components/videos/lazy-video-iframe";
import { publicVideoDjName } from "@/lib/mixes/public-mix";
import { resolveVideoArtworkUrl } from "@/lib/videos/artwork";
import {
  detectVideoPlatform,
  getYouTubeEmbedUrl,
  watchButtonLabel,
} from "@/lib/videos/platform";

export type FeaturedVideoCardVideo = {
  id: string;
  title: string;
  video_url: string;
  thumbnail_url: string | null;
  category: string | null;
};

export function FeaturedVideoCard({ video }: { video: FeaturedVideoCardVideo }) {
  const platform = detectVideoPlatform(video.video_url);
  const youtubeEmbedUrl = platform === "youtube" ? getYouTubeEmbedUrl(video.video_url) : null;
  const artworkUrl = resolveVideoArtworkUrl({
    videoUrl: video.video_url,
    thumbnailUrl: video.thumbnail_url,
  });
  const djName = publicVideoDjName(video.title);

  return (
    <article className="panel-subtle flex h-full flex-col overflow-hidden">
      {platform === "youtube" && youtubeEmbedUrl ? (
        <LazyVideoIframe
          embedSrc={youtubeEmbedUrl}
          title={video.title}
          posterUrl={artworkUrl}
          allow={YOUTUBE_EMBED_ALLOW}
        />
      ) : artworkUrl ? (
        <ArtworkImage src={artworkUrl} fallbackLabel={djName ?? video.title} />
      ) : (
        <div className="flex aspect-video items-end bg-night-elevated p-4">
          <p className="text-lg font-semibold text-white">{djName ?? video.title}</p>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        {djName ? (
          <p className="text-lg font-semibold tracking-tight text-white">{djName}</p>
        ) : video.category?.trim() ? (
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            {video.category}
          </p>
        ) : null}
        <h3
          className={`line-clamp-3 text-sm leading-relaxed text-zinc-300 ${
            djName || video.category?.trim() ? "mt-1" : ""
          }`}
          title={video.title}
        >
          {video.title}
        </h3>
        <div className="mt-auto pt-4">
          <a
            href={video.video_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-zinc-200 underline-offset-4 transition hover:text-white hover:underline"
          >
            {watchButtonLabel(platform)}
          </a>
        </div>
      </div>
    </article>
  );
}
