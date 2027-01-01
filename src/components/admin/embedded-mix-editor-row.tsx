"use client";

import { updateEmbeddedMix } from "@/app/actions/admin-dashboard";
import { ArtworkUploadField } from "@/components/admin/artwork-upload-field";
import { DeleteEmbeddedMixButton } from "@/components/admin/delete-embedded-mix-button";
import { mixEmbedPlatformLabel } from "@/lib/mixes/embed";
import type { TableRow } from "@/types/database";
import { useState, useTransition } from "react";

type EmbeddedMix = TableRow<"embedded_mixes">;

export function EmbeddedMixEditorRow({ mix }: { mix: EmbeddedMix }) {
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState(mix.title);
  const [djName, setDjName] = useState(mix.dj_name ?? "");
  const [mixUrl, setMixUrl] = useState(mix.mix_url);
  const [artworkUrl, setArtworkUrl] = useState(mix.artwork_url ?? "");
  const [published, setPublished] = useState(mix.published);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  return (
    <tr className="text-zinc-300">
      <td className="py-3 pr-3 align-top">
        <input
          value={title}
          disabled={isPending}
          onChange={(event) => setTitle(event.target.value)}
          className="ui-input w-full min-w-[11rem] px-2 py-1.5 text-sm"
          aria-label="Mix title"
        />
      </td>
      <td className="py-3 pr-3 align-top">
        <input
          value={djName}
          disabled={isPending}
          onChange={(event) => setDjName(event.target.value)}
          className="ui-input w-full min-w-[8rem] px-2 py-1.5 text-sm"
          aria-label="DJ name"
        />
      </td>
      <td className="py-3 pr-3 align-top">
        <input
          value={mixUrl}
          disabled={isPending}
          onChange={(event) => setMixUrl(event.target.value)}
          className="ui-input w-full min-w-[16rem] px-2 py-1.5 text-sm"
          aria-label="Mix URL"
        />
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-zinc-500">{mixEmbedPlatformLabel(mix.platform)}</span>
          <a
            href={mixUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            Open
          </a>
        </div>
      </td>
      <td className="py-3 pr-3 align-top">
        <ArtworkUploadField
          name={`artwork_url_${mix.id}`}
          value={artworkUrl}
          onChange={setArtworkUrl}
          disabled={isPending}
          label="Artwork"
        />
      </td>
      <td className="py-3 pr-3 align-top">
        <label className="inline-flex items-center gap-2 text-sm text-zinc-300">
          <input
            type="checkbox"
            checked={published}
            disabled={isPending}
            onChange={(event) => setPublished(event.target.checked)}
            className="h-4 w-4 rounded border-white/20 bg-white/[0.03] text-zinc-100 focus:ring-zinc-400"
          />
          {published ? "Published" : "Draft"}
        </label>
      </td>
      <td className="py-3 align-top">
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              const payload = new FormData();
              payload.set("id", mix.id);
              payload.set("title", title);
              payload.set("dj_name", djName);
              payload.set("mix_url", mixUrl);
              payload.set("artwork_url", artworkUrl);
              if (published) {
                payload.set("published", "true");
              }

              setMessage(null);
              setIsError(false);

              startTransition(async () => {
                const result = await updateEmbeddedMix(payload);
                if (result.ok) {
                  setMessage("Saved");
                  setIsError(false);
                  return;
                }
                setMessage(result.message ?? "Save failed");
                setIsError(true);
              });
            }}
            className="ui-btn-ghost whitespace-nowrap px-3 py-1.5 disabled:opacity-50"
          >
            {isPending ? "Saving..." : "Save"}
          </button>
          <DeleteEmbeddedMixButton mixId={mix.id} label={mix.title} />
        </div>
        {message ? (
          <p className={`mt-1 text-right text-xs ${isError ? "text-red-300" : "text-emerald-300"}`}>
            {message}
          </p>
        ) : null}
      </td>
    </tr>
  );
}
