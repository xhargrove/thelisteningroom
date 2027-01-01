"use client";

import { createVideo } from "@/app/actions/admin-dashboard";
import { ArtworkUploadField } from "@/components/admin/artwork-upload-field";
import { todayVideoEventDateInput } from "@/lib/videos/video-date";
import { useState, useTransition } from "react";

export function AddVideoForm() {
  const [isPending, startTransition] = useTransition();
  const [thumbnailUrl, setThumbnailUrl] = useState("");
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
          const result = await createVideo(formData);
          if (result.ok) {
            setMessage("Video added.");
            setIsError(false);
            form.reset();
            setThumbnailUrl("");
            return;
          }
          setMessage(result.message ?? "Could not add video.");
          setIsError(true);
        });
      }}
    >
      <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-300">Add video</h3>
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
          <span className="text-xs text-zinc-400">Category</span>
          <input
            name="category"
            disabled={isPending}
            className="ui-input px-3 py-2 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-zinc-400">Event date</span>
          <input
            type="date"
            name="event_date"
            required
            defaultValue={todayVideoEventDateInput()}
            disabled={isPending}
            className="ui-input px-3 py-2 text-sm"
          />
          <span className="text-xs leading-snug text-zinc-500">
            Newest dates appear first on the videos page.
          </span>
        </label>
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-xs text-zinc-400">Video URL</span>
          <input
            type="url"
            name="video_url"
            required
            disabled={isPending}
            placeholder="https://..."
            className="ui-input px-3 py-2 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-xs text-zinc-400">Thumbnail URL</span>
          <input
            type="url"
            value={thumbnailUrl}
            onChange={(event) => setThumbnailUrl(event.target.value)}
            disabled={isPending}
            placeholder="https://..."
            className="ui-input px-3 py-2 text-sm"
          />
        </label>
        <div className="sm:col-span-2">
          <ArtworkUploadField
            name="thumbnail_url"
            value={thumbnailUrl}
            onChange={setThumbnailUrl}
            disabled={isPending}
            label="Upload thumbnail"
          />
        </div>
      </div>

      <label className="mt-3 inline-flex items-center gap-2 text-sm text-zinc-300">
        <input
          type="checkbox"
          name="published"
          disabled={isPending}
          className="h-4 w-4 rounded border-white/20 bg-white/[0.04] text-zinc-200 focus:ring-zinc-400"
        />
        Published
      </label>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="ui-btn-primary"
        >
          {isPending ? "Saving..." : "Add video"}
        </button>
        {message ? (
          <p className={`text-sm ${isError ? "text-red-300" : "text-emerald-300"}`}>{message}</p>
        ) : null}
      </div>
    </form>
  );
}
