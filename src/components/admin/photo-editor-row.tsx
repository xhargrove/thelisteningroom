"use client";

import { updatePhotoPost } from "@/app/actions/admin-dashboard";
import { DeletePhotoButton } from "@/components/admin/delete-photo-button";
import {
  coercePhotoUrls,
  DIRECT_IMAGE_URL_REQUIREMENT,
  isDirectImageUrl,
  PHOTO_GALLERY_LINK_EXPLAINER,
  urlsToTextarea,
} from "@/lib/photos/media-urls";
import { photoEventDateInputValue } from "@/lib/photos/photo-date";
import { uploadPhotoFiles } from "@/lib/photos/upload-photo-files";
import type { TableRow } from "@/types/database";
import { useMemo, useRef, useState, useTransition } from "react";

type PhotoPost = TableRow<"photos">;

export function PhotoEditorRow({ post }: { post: PhotoPost }) {
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState(post.title);
  const [caption, setCaption] = useState(post.caption ?? "");
  const [linkUrl, setLinkUrl] = useState(post.link_url ?? "");
  const [mediaUrls, setMediaUrls] = useState(urlsToTextarea(coercePhotoUrls(post.media_urls)));
  const [published, setPublished] = useState(post.published);
  const [eventDate, setEventDate] = useState(photoEventDateInputValue(post));
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showcaseImage = useMemo(() => {
    return mediaUrls
      .split(/\r?\n|,/g)
      .map((url) => url.trim())
      .find(isDirectImageUrl);
  }, [mediaUrls]);

  return (
    <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
      <div className="grid gap-4 lg:grid-cols-[10rem_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-xl border border-white/10 bg-black">
          {showcaseImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={showcaseImage} alt="" className="aspect-[4/3] h-full w-full object-cover" />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center px-3 text-center text-xs text-zinc-500">
              No showcase photo yet
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-zinc-400">Title</span>
            <input
              value={title}
              disabled={isPending}
              onChange={(event) => setTitle(event.target.value)}
              className="ui-input px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-zinc-400">Event date</span>
            <input
              type="date"
              value={eventDate}
              required
              disabled={isPending}
              onChange={(event) => setEventDate(event.target.value)}
              className="ui-input px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-zinc-400">Post link</span>
            <input
              value={linkUrl}
              disabled={isPending}
              onChange={(event) => setLinkUrl(event.target.value)}
              className="ui-input px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs text-zinc-400">Caption</span>
            <textarea
              value={caption}
              rows={2}
              disabled={isPending}
              onChange={(event) => setCaption(event.target.value)}
              className="ui-input px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs text-zinc-400">Photo or gallery URLs</span>
            <textarea
              value={mediaUrls}
              rows={3}
              disabled={isPending}
              onChange={(event) => setMediaUrls(event.target.value)}
              className="ui-input px-3 py-2 font-mono text-sm"
              aria-describedby={`photo-urls-hint-${post.id}`}
            />
            <span id={`photo-urls-hint-${post.id}`} className="text-[11px] leading-snug text-zinc-500">
              {DIRECT_IMAGE_URL_REQUIREMENT} {PHOTO_GALLERY_LINK_EXPLAINER}
            </span>
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs font-medium text-zinc-200">Upload showcase photo</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              multiple
              disabled={isPending}
              className="text-sm text-zinc-200 file:mr-3 file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-black hover:file:bg-yellow-300 disabled:opacity-50"
            />
            <span className="text-[11px] leading-snug text-zinc-500">
              Choose a photo, then click Save. The gallery tile will show this image, and the original
              album link stays available.
            </span>
          </label>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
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
        <div className="flex items-center gap-3">
          {message ? (
            <p className={`text-sm ${isError ? "text-red-300" : "text-emerald-300"}`}>{message}</p>
          ) : null}
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              setMessage(null);
              setIsError(false);

              startTransition(async () => {
                const mergedUrls = mediaUrls
                  .split(/\r?\n|,/g)
                  .map((url) => url.trim())
                  .filter(Boolean);
                const photoFiles = fileInputRef.current?.files
                  ? Array.from(fileInputRef.current.files)
                  : [];

                try {
                  const uploadedUrls = await uploadPhotoFiles(photoFiles);
                  mergedUrls.push(...uploadedUrls);
                } catch (error) {
                  setMessage(error instanceof Error ? error.message : "Could not upload photo.");
                  setIsError(true);
                  return;
                }

                if (mergedUrls.length === 0) {
                  setMessage("Add a photo URL, gallery link, or upload a photo to showcase the link.");
                  setIsError(true);
                  return;
                }

                const nextMediaUrls = mergedUrls.join("\n");
                const payload = new FormData();
                payload.set("id", post.id);
                payload.set("title", title);
                payload.set("caption", caption);
                payload.set("link_url", linkUrl);
                payload.set("event_date", eventDate);
                payload.set("media_urls", nextMediaUrls);
                if (published) {
                  payload.set("published", "true");
                }

                const result = await updatePhotoPost(payload);
                if (result.ok) {
                  setMediaUrls(nextMediaUrls);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                  setMessage("Saved");
                  setIsError(false);
                  return;
                }
                setMessage(result.message ?? "Save failed");
                setIsError(true);
              });
            }}
            className="ui-btn-primary px-4 py-2 text-sm disabled:opacity-50"
          >
            {isPending ? "Saving..." : "Save"}
          </button>
          <DeletePhotoButton photoId={post.id} label={post.title} />
        </div>
      </div>
    </article>
  );
}
