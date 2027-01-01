import type { ReactNode } from "react";
import { AddEventForm } from "@/components/admin/add-event-form";
import { AddPhotoForm } from "@/components/admin/add-photo-form";
import { AddEmbeddedMixForm } from "@/components/admin/add-embedded-mix-form";
import { AddVideoForm } from "@/components/admin/add-video-form";
import { MuxUploadForm } from "@/components/admin/mux-upload-form";
import { VideoDeliveryGuidance } from "@/components/admin/video-delivery-guidance";
import { EmbeddedMixEditorRow } from "@/components/admin/embedded-mix-editor-row";
import { EventEditorRow } from "@/components/admin/event-editor-row";
import { MixEditorRow } from "@/components/admin/mix-editor-row";
import { PhotoEditorRow } from "@/components/admin/photo-editor-row";
import { VideoEditorRow } from "@/components/admin/video-editor-row";
import { SectionCard } from "@/components/admin/section-card";
import { formatAdminDateTime } from "@/lib/admin/format-admin-date";
import { formatEmailRole } from "@/lib/email-signup/roles";
import type { TableRow } from "@/types/database";

function TableShell({
  children,
  empty,
}: {
  children: ReactNode;
  empty: boolean;
}) {
  if (empty) {
    return <p className="text-sm text-zinc-400">Nothing here yet.</p>;
  }
  return (
    <div className="-mx-4 overflow-x-auto sm:mx-0">
      <div className="inline-block min-w-full align-middle">{children}</div>
    </div>
  );
}

export function EmailsTable({ emails }: { emails: TableRow<"emails">[] }) {
  return (
    <SectionCard
      id="emails"
      title="Email list"
      description="Newsletter and signup addresses. Newest uploads appear first."
    >
      <TableShell empty={emails.length === 0}>
        <table className="min-w-[1020px] w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-zinc-400">
              <th className="pb-3 pr-4 font-medium">Name</th>
              <th className="pb-3 pr-4 font-medium">Email</th>
              <th className="pb-3 pr-4 font-medium">Role</th>
              <th className="pb-3 pr-4 font-medium">Source</th>
              <th className="pb-3 pr-4 font-medium">Phone</th>
              <th className="pb-3 pr-4 font-medium">City / ZIP</th>
              <th className="pb-3 pr-4 font-medium">Interests</th>
              <th className="pb-3 font-medium">Signed up</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {emails.map((row) => (
              <tr key={row.id} className="text-zinc-300">
                <td className="py-3 pr-4 align-top">{row.name}</td>
                <td className="py-3 pr-4 align-top">
                  <a href={`mailto:${row.email}`} className="text-accent hover:underline">
                    {row.email}
                  </a>
                </td>
                <td className="py-3 pr-4 align-top">{formatEmailRole(row.role)}</td>
                <td className="py-3 pr-4 align-top text-zinc-400">{row.source ?? "—"}</td>
                <td className="whitespace-nowrap py-3 pr-4 align-top text-zinc-400">
                  {row.phone ? (
                    <>
                      {row.phone}
                      {row.sms_opt_in ? (
                        <span className="ml-2 rounded-full border border-emerald-500/30 px-1.5 py-0.5 text-[10px] text-emerald-300">
                          SMS
                        </span>
                      ) : null}
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="py-3 pr-4 align-top text-zinc-400">{row.city ?? "—"}</td>
                <td className="py-3 pr-4 align-top text-zinc-400">
                  {row.interests && row.interests.length > 0 ? row.interests.join(", ") : "—"}
                </td>
                <td className="whitespace-nowrap py-3 align-top text-zinc-500">
                  {formatAdminDateTime(row.created_at)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableShell>
    </SectionCard>
  );
}

export function EmbeddedMixesManager({ mixes }: { mixes: TableRow<"embedded_mixes">[] }) {
  return (
    <SectionCard
      id="homepage-mixes"
      title="Homepage mix embeds"
      description="Paste Mixcloud, SoundCloud, or YouTube links. Published rows play on the homepage. Platform artwork is used automatically; upload custom artwork when a thumbnail is missing. Newest embeds appear first."
    >
      <div className="space-y-5">
        <AddEmbeddedMixForm />
        <TableShell empty={mixes.length === 0}>
          <table className="min-w-[1100px] w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-zinc-400">
                <th className="pb-3 pr-3 font-medium">Title</th>
                <th className="pb-3 pr-3 font-medium">DJ</th>
                <th className="pb-3 pr-3 font-medium">Mix URL</th>
                <th className="pb-3 pr-3 font-medium">Artwork</th>
                <th className="pb-3 pr-3 font-medium">Published</th>
                <th className="pb-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {mixes.map((row) => (
                <EmbeddedMixEditorRow key={row.id} mix={row} />
              ))}
            </tbody>
          </table>
        </TableShell>
      </div>
    </SectionCard>
  );
}

export function MixesTable({ mixes }: { mixes: TableRow<"dj_mixes">[] }) {
  return (
    <SectionCard
      id="mixes"
      title="DJ mix submissions"
      description="Review public submissions. Open each mix link to listen, then update status. Delete spam permanently. Newest uploads appear first."
    >
      <TableShell empty={mixes.length === 0}>
        <table className="min-w-[1180px] w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-zinc-400">
              <th className="pb-3 pr-3 font-medium">DJ</th>
              <th className="pb-3 pr-3 font-medium">Title</th>
              <th className="pb-3 pr-3 font-medium">Email</th>
              <th className="pb-3 pr-3 font-medium">Mix link</th>
              <th className="pb-3 pr-3 font-medium">City / IG / platform</th>
              <th className="pb-3 pr-3 font-medium">Notes</th>
              <th className="pb-3 pr-3 font-medium">Status</th>
              <th className="pb-3 pr-3 font-medium">Submitted</th>
              <th className="pb-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {mixes.map((row) => (
              <MixEditorRow key={row.id} mix={row} />
            ))}
          </tbody>
        </table>
      </TableShell>
    </SectionCard>
  );
}

export function VideosAddPanel({ muxUploadEnabled = false }: { muxUploadEnabled?: boolean }) {
  return (
    <SectionCard
      id="add-video"
      title="Add video"
      description="Upload a file or paste a video URL. New videos stay drafts until you publish them in the library."
    >
      <div className="space-y-5">
        <VideoDeliveryGuidance />
        <AddVideoForm />
        {muxUploadEnabled ? <MuxUploadForm /> : null}
      </div>
    </SectionCard>
  );
}

export function VideosManager({ videos }: { videos: TableRow<"videos">[] }) {
  return (
    <SectionCard
      id="videos"
      title="Video library"
      description="Set each video date to keep the library in order, then Save. Scroll the table horizontally to reach Actions. Public /videos shows published items only."
    >
      <div className="space-y-5">
        <TableShell empty={videos.length === 0}>
          <table className="min-w-[1240px] w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-zinc-400">
                <th className="pb-3 pr-3 font-medium">Title</th>
                <th className="pb-3 pr-3 font-medium">Video URL</th>
                <th className="pb-3 pr-3 font-medium">Thumbnail URL</th>
                <th className="pb-3 pr-3 font-medium">Category</th>
                <th className="pb-3 pr-3 font-medium">Event date</th>
                <th className="pb-3 pr-3 font-medium">Published</th>
                <th className="pb-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {videos.map((row) => (
                <VideoEditorRow key={row.id} video={row} />
              ))}
            </tbody>
          </table>
        </TableShell>
      </div>
    </SectionCard>
  );
}

export function PhotosAddPanel() {
  return (
    <SectionCard
      id="add-photo"
      title="Add photo post"
      description="Set the event date, paste a gallery link, upload a showcase photo, then save the post."
    >
      <AddPhotoForm />
    </SectionCard>
  );
}

export function PhotosManager({ photos }: { photos: TableRow<"photos">[] }) {
  return (
    <SectionCard
      id="photos"
      title="Photo posts"
      description="Change the date on a post to move it in the gallery, then click Save. Newest dates appear first."
    >
      {photos.length === 0 ? (
        <p className="text-sm text-zinc-400">Nothing here yet.</p>
      ) : (
        <div className="space-y-4">
          {photos.map((row) => (
            <PhotoEditorRow key={row.id} post={row} />
          ))}
        </div>
      )}
    </SectionCard>
  );
}

export function EventsAddPanel() {
  return (
    <SectionCard
      id="add-event"
      title="Add event"
      description="Create a new event with date, location, flyer, and RSVP link."
    >
      <AddEventForm />
    </SectionCard>
  );
}

export function EventsManager({ events }: { events: TableRow<"events">[] }) {
  return (
    <SectionCard
      id="events"
      title="Event manager"
      description="Edit and remove events. Use ↑ / ↓ under Public order so the first upcoming row matches who you want featured on /events (not always earliest date)."
    >
      <div className="space-y-5">
        <TableShell empty={events.length === 0}>
          <table className="min-w-[1420px] w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-zinc-400">
                <th className="w-[6.5rem] pb-3 pr-3 font-medium">Public order</th>
                <th className="pb-3 pr-3 font-medium">When</th>
                <th className="pb-3 pr-3 font-medium">Title</th>
                <th className="pb-3 pr-3 font-medium">Location</th>
                <th className="pb-3 pr-3 font-medium">Description</th>
                <th className="pb-3 pr-3 font-medium">RSVP link</th>
                <th className="pb-3 pr-3 font-medium">Flyer (9:16)</th>
                <th className="pb-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {events.map((row, index) => (
                <EventEditorRow
                  key={row.id}
                  event={row}
                  orderIndex={index}
                  orderTotal={events.length}
                />
              ))}
            </tbody>
          </table>
        </TableShell>
      </div>
    </SectionCard>
  );
}
