"use client";

import { useState } from "react";

type LazyMixEmbedProps = {
  embedSrc: string;
  title: string;
  allow: string;
  height: number;
  platformLabel: string;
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
}: LazyMixEmbedProps) {
  const [active, setActive] = useState(false);
  const isVideo = height === 0;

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
      className={`group relative flex w-full cursor-pointer items-center justify-center overflow-hidden bg-black text-left ${
        isVideo ? "aspect-video" : ""
      }`}
      style={isVideo ? undefined : { height }}
      aria-label={`Play embedded mix: ${title}`}
    >
      <div
        className="absolute inset-0 bg-gradient-to-br from-zinc-800 via-night-elevated to-black"
        aria-hidden
      />
      <span className="relative z-10 flex flex-col items-center gap-2">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white shadow-lg backdrop-blur-sm transition group-hover:scale-105 group-hover:border-accent/40 group-hover:bg-black/70">
          <svg viewBox="0 0 24 24" className="ml-0.5 h-6 w-6" fill="currentColor" aria-hidden>
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
        <span className="text-xs font-medium uppercase tracking-wider text-zinc-300">
          Play on {platformLabel}
        </span>
      </span>
    </button>
  );
}
