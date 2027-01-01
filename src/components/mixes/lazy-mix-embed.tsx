"use client";

import { useState } from "react";

type LazyMixEmbedProps = {
  embedSrc: string;
  title: string;
  allow: string;
  height: number;
  platformLabel: string;
  posterUrl?: string | null;
  fallbackLabel?: string | null;
};

/**
 * Mounts Mixcloud / SoundCloud / YouTube players only after a click so the homepage
 * does not boot several third-party widgets on first paint.
 */
export function LazyMixEmbed({
  embedSrc,
  title,
  allow,
  height,
  platformLabel,
  posterUrl,
  fallbackLabel,
}: LazyMixEmbedProps) {
  const [active, setActive] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const isVideo = height === 0;
  const showPoster = Boolean(posterUrl) && !posterFailed;

  if (active) {
    return (
      <iframe
        src={embedSrc}
        title={title}
        className={isVideo ? "aspect-video h-full w-full border-0 bg-black" : "w-full border-0 bg-black"}
        style={isVideo ? undefined : { height }}
        allow={allow}
        allowFullScreen
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setActive(true)}
      className="group relative flex aspect-video w-full cursor-pointer items-center justify-center overflow-hidden bg-black text-left"
      aria-label={`Play ${title} on ${platformLabel}`}
    >
      {showPoster ? (
        // eslint-disable-next-line @next/next/no-img-element -- platform or uploaded artwork
        <img
          src={posterUrl ?? ""}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
          decoding="async"
          onError={() => setPosterFailed(true)}
        />
      ) : (
        <div className="absolute inset-0 flex items-end bg-night-elevated p-4" aria-hidden>
          <span className="text-lg font-semibold text-white">
            {fallbackLabel?.trim() || title}
          </span>
        </div>
      )}
      <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition group-hover:border-white/40">
        <svg viewBox="0 0 24 24" className="ml-0.5 h-6 w-6" fill="currentColor" aria-hidden>
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
    </button>
  );
}
