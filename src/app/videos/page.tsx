import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { VideosGallery } from "@/components/videos/videos-gallery";
import { sortVideosByDate } from "@/lib/videos/video-date";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { hasSupabasePublicConfig } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Videos",
};

export const dynamic = "force-dynamic";

function VideosPageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[60vh] pt-12 sm:pt-14 lg:pt-16">
      <div className="page-wrap">
        <PageHeader
          kicker="Video archive"
          title="All sets & performances"
          description="Watch DJ sets and highlights from The Listening Xperience."
        />
        {children}
      </div>
    </div>
  );
}

export default async function VideosPage() {
  if (!hasSupabasePublicConfig()) {
    return (
      <VideosPageShell>
        <p className="mx-auto max-w-xl text-center text-zinc-300">
          Add Supabase environment variables to load videos from the database.
        </p>
      </VideosPageShell>
    );
  }

  const supabase = await createSupabaseServerClient();

  const { data: rows, error } = await supabase
    .from("videos")
    .select("id, title, video_url, thumbnail_url, category, published, event_date, created_at")
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <VideosPageShell>
        <p className="mx-auto max-w-xl rounded-lg border border-red-500/30 bg-red-950/30 px-4 py-3 text-center text-sm text-red-200">
          Could not load videos. Try again later.
        </p>
      </VideosPageShell>
    );
  }

  const videos = sortVideosByDate(rows ?? []);

  return (
    <VideosPageShell>
      <VideosGallery videos={videos} />
    </VideosPageShell>
  );
}
