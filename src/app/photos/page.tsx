import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PhotoCard } from "@/components/photos/photo-card";
import { PhotosEmpty } from "@/components/photos/photos-empty";
import { PhotosInstagramCta } from "@/components/photos/photos-instagram-cta";
import { PageHeader } from "@/components/ui/page-header";
import { coercePhotoUrls } from "@/lib/photos/media-urls";
import { sortPhotoPostsByDate } from "@/lib/photos/photo-date";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { hasSupabasePublicConfig } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Photos",
};

export const dynamic = "force-dynamic";

function PhotosPageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[60vh] pt-12 sm:pt-14 lg:pt-16">
      <div className="page-wrap">
        <PageHeader
          kicker="Photo gallery"
          title="Captured moments"
          description="Relive the energy from our events — carousels, flyers, and room highlights."
        />
        {children}
      </div>
    </div>
  );
}

export default async function PhotosPage() {
  if (!hasSupabasePublicConfig()) {
    return (
      <PhotosPageShell>
        <p className="mx-auto max-w-xl text-center text-zinc-300">
          Add Supabase environment variables to load photo posts from the database.
        </p>
      </PhotosPageShell>
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data: rows, error } = await supabase
    .from("photos")
    .select("id, title, caption, link_url, media_urls, published, event_date, created_at")
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <PhotosPageShell>
        <p className="mx-auto max-w-xl rounded-lg border border-red-500/30 bg-red-950/30 px-4 py-3 text-center text-sm text-red-200">
          Could not load photo posts. Try again later.
        </p>
      </PhotosPageShell>
    );
  }

  const photos = sortPhotoPostsByDate(rows ?? []);
  const listable = photos.filter((p) => coercePhotoUrls(p.media_urls).length > 0);

  return (
    <PhotosPageShell>
      {photos.length === 0 ? (
        <PhotosEmpty />
      ) : listable.length === 0 ? (
        <div className="rounded-lg border border-amber-500/25 bg-amber-950/20 px-6 py-8 text-center text-sm text-amber-100">
          Published posts need at least one media URL. Add direct image links or gallery URLs in admin.
        </div>
      ) : (
        <>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listable.map((post, index) => (
              <li key={post.id}>
                <PhotoCard post={post} index={index} />
              </li>
            ))}
          </ul>
          <PhotosInstagramCta />
        </>
      )}
    </PhotosPageShell>
  );
}
