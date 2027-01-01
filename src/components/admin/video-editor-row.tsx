"use client";

import { updateVideo } from "@/app/actions/admin-dashboard";
import { ArtworkUploadField } from "@/components/admin/artwork-upload-field";
import { DeleteVideoButton } from "@/components/admin/delete-video-button";
import { videoEventDateInputValue } from "@/lib/videos/video-date";
import type { TableRow } from "@/types/database";
import { useState, useTransition } from "react";

type Video = TableRow<"videos">;

export function VideoEditorRow({ video }: { video: Video }) {
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState(video.title);
  const [videoUrl, setVideoUrl] = useState(video.video_url);
  const [thumbnailUrl, setThumbnailUrl] = useState(video.thumbnail_url ?? "");
  const [category, setCategory] = useState(video.category ?? "");
  const [eventDate, setEventDate] = useState(videoEventDateInputValue(video));
  const [published, setPublished] = useState(video.published);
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
        />
      </td>
      <td className="py-3 pr-3 align-top">
        <input
          value={videoUrl}
          disabled={isPending}
          onChange={(event) => setVideoUrl(event.target.value)}
          className="ui-input w-full min-w-[13rem] px-2 py-1.5 text-sm"
        />
        <a
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-block text-xs text-accent hover:underline"
        >
          Open
        </a>
      </td>
      <td className="py-3 pr-3 align-top">
        <input
          value={thumbnailUrl}
          disabled={isPending}
          onChange={(event) => setThumbnailUrl(event.target.value)}
          className="ui-input w-full min-w-[13rem] px-2 py-1.5 text-sm"
        />
        <div className="mt-2">
          <ArtworkUploadField
            name={`thumbnail_url_${video.id}`}
            value={thumbnailUrl}
            onChange={setThumbnailUrl}
            disabled={isPending}
            label="Upload thumbnail"
          />
        </div>
      </td>
      <td className="py-3 pr-3 align-top">
        <input
          value={category}
          disabled={isPending}
          onChange={(event) => setCategory(event.target.value)}
          className="ui-input w-full min-w-[8rem] px-2 py-1.5 text-sm"
        />
      </td>
      <td className="py-3 pr-3 align-top">
        <input
          type="date"
          value={eventDate}
          required
          disabled={isPending}
          onChange={(event) => setEventDate(event.target.value)}
          className="ui-input w-full min-w-[9.5rem] px-2 py-1.5 text-sm"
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
              payload.set("id", video.id);
              payload.set("title", title);
              payload.set("video_url", videoUrl);
              payload.set("thumbnail_url", thumbnailUrl);
              payload.set("category", category);
              payload.set("event_date", eventDate);
              if (published) {
                payload.set("published", "true");
              }

              setMessage(null);
              setIsError(false);

              startTransition(async () => {
                const result = await updateVideo(payload);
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
          <DeleteVideoButton videoId={video.id} label={video.title} />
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
