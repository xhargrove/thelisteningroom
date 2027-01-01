"use client";

import { uploadArtworkFile } from "@/lib/media/artwork-upload";
import { useState } from "react";

type ArtworkUploadFieldProps = {
  name: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  label?: string;
};

export function ArtworkUploadField({
  name,
  value,
  onChange,
  disabled = false,
  label = "Artwork",
}: ArtworkUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={value} />
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin preview of uploaded artwork
        <img
          src={value}
          alt=""
          className="h-16 w-28 rounded-lg border border-white/10 object-cover"
        />
      ) : null}
      <label className="flex flex-col gap-1.5">
        <span className="text-xs text-zinc-400">{label}</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          disabled={disabled || uploading}
          className="block w-full text-xs text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            setError(null);
            setUploading(true);
            void uploadArtworkFile(file)
              .then((publicUrl) => onChange(publicUrl))
              .catch((uploadError: unknown) => {
                setError(
                  uploadError instanceof Error
                    ? uploadError.message
                    : "Could not upload artwork.",
                );
              })
              .finally(() => setUploading(false));
          }}
        />
      </label>
      <p className="text-xs text-zinc-500">
        {uploading
          ? "Uploading artwork..."
          : "Upload custom artwork when a platform thumbnail is missing."}
      </p>
      {value ? (
        <button
          type="button"
          disabled={disabled || uploading}
          onClick={() => onChange("")}
          className="text-xs text-zinc-400 underline-offset-4 hover:text-white hover:underline"
        >
          Remove artwork
        </button>
      ) : null}
      {error ? <p className="text-xs text-red-300">{error}</p> : null}
    </div>
  );
}
