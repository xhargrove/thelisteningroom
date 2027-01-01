import { ArtworkImage } from "@/components/media/artwork-image";
import { LazyMixEmbed } from "@/components/mixes/lazy-mix-embed";
import { getMixEmbed, mixEmbedPlatformLabel } from "@/lib/mixes/embed";
import { publicMixDjName, publicMixUrl } from "@/lib/mixes/public-mix";

export type FeaturedMixCardMix = {
  id: string;
  title: string;
  dj_name: string | null;
  mix_url: string;
  platform: string | null;
};

export function FeaturedMixCard({
  mix,
  artworkUrl,
}: {
  mix: FeaturedMixCardMix;
  artworkUrl: string | null;
}) {
  const mixUrl = publicMixUrl(mix.mix_url, mix.title);
  const djName = publicMixDjName(mix.dj_name, mix.title);
  const embed = getMixEmbed(mixUrl);
  const platformLabel = mix.platform?.trim()
    ? mixEmbedPlatformLabel(mix.platform)
    : embed.label;

  return (
    <article className="panel-subtle flex h-full flex-col overflow-hidden">
      {embed.embedSrc ? (
        <LazyMixEmbed
          embedSrc={embed.embedSrc}
          title={mix.title}
          allow={embed.allow}
          height={embed.height}
          platformLabel={platformLabel}
          posterUrl={artworkUrl}
          fallbackLabel={djName}
        />
      ) : artworkUrl ? (
        <ArtworkImage src={artworkUrl} fallbackLabel={djName ?? mix.title} />
      ) : (
        <div className="flex aspect-video items-end bg-night-elevated p-4">
          <p className="text-lg font-semibold text-white">{djName ?? mix.title}</p>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        {djName ? (
          <p className="text-lg font-semibold tracking-tight text-white">{djName}</p>
        ) : null}
        <h3
          className={`line-clamp-3 text-sm leading-relaxed text-zinc-300 ${djName ? "mt-1" : ""}`}
          title={mix.title}
        >
          {mix.title}
        </h3>
        <div className="mt-auto pt-4">
          <a
            href={mixUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-zinc-200 underline-offset-4 transition hover:text-white hover:underline"
          >
            Open mix
          </a>
        </div>
      </div>
    </article>
  );
}
