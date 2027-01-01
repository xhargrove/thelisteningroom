"use client";

import { useState } from "react";

export function ArtworkImage({
  src,
  fallbackLabel,
}: {
  src: string;
  fallbackLabel: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex aspect-video items-end bg-night-elevated p-4">
        <p className="text-lg font-semibold text-white">{fallbackLabel}</p>
      </div>
    );
  }

  return (
    <div className="relative aspect-video overflow-hidden bg-black">
      {/* eslint-disable-next-line @next/next/no-img-element -- platform or uploaded artwork */}
      <img
        src={src}
        alt=""
        className="h-full w-full object-cover"
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    </div>
  );
}
