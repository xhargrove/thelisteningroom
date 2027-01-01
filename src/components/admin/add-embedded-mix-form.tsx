"use client";

import { createEmbeddedMix } from "@/app/actions/admin-dashboard";
import { ArtworkUploadField } from "@/components/admin/artwork-upload-field";
import { useState, useTransition } from "react";

export function AddEmbeddedMixForm() {
  const [isPending, startTransition] = useTransition();
  const [artworkUrl, setArtworkUrl] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  return (
    <form
      className="panel-subtle p-4 sm:p-5"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);
        setMessage(null);
        setIsError(false);

        startTransition(async () => {
          const result = await createEmbeddedMix(formData);
          if (result.ok) {
            setMessage("Mix embed added.");
            setIsError(false);
            form.reset();
            setArtworkUrl("");
            return;
          }
          setMessage(result.message ?? "Could not add mix embed.");
          setIsError(true);
        });
      }}
    >
      <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-300">Add mix embed</h3>
      <p className="mt-1 text-sm text-zinc-400">
        Paste a Mixcloud, SoundCloud, or YouTube link. Published embeds appear on the homepage.
        Platform artwork is used automatically when available.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-zinc-400">Title</span>
          <input
            name="title"
            required
            disabled={isPending}
            className="ui-input px-3 py-2 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-zinc-400">DJ name</span>
          <input name="dj_name" disabled={isPending} className="ui-input px-3 py-2 text-sm" />
        </label>
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-xs text-zinc-400">Mix URL</span>
          <input
            type="url"
            name="mix_url"
            required
            disabled={isPending}
            placeholder="https://www.mixcloud.com/… or https://soundcloud.com/…"
            className="ui-input px-3 py-2 text-sm"
          />
        </label>
        <div className="sm:col-span-2">
          <ArtworkUploadField
            name="artwork_url"
            value={artworkUrl}
            onChange={setArtworkUrl}
            disabled={isPending}
            label="Custom artwork"
          />
        </div>
      </div>

      <label className="mt-3 inline-flex items-center gap-2 text-sm text-zinc-300">
        <input
          type="checkbox"
          name="published"
          defaultChecked
          disabled={isPending}
          className="h-4 w-4 rounded border-white/20 bg-white/[0.04] text-zinc-200 focus:ring-zinc-400"
        />
        Published on homepage
      </label>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button type="submit" disabled={isPending} className="ui-btn-primary">
          {isPending ? "Saving..." : "Add mix"}
        </button>
        {message ? (
          <p className={`text-sm ${isError ? "text-red-300" : "text-emerald-300"}`}>{message}</p>
        ) : null}
      </div>
    </form>
  );
}
