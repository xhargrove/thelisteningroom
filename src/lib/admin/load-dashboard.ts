import type { SupabaseClient } from "@supabase/supabase-js";
import { sortPhotoPostsByDate } from "@/lib/photos/photo-date";
import { sortVideosByDate } from "@/lib/videos/video-date";
import type { TableRow } from "@/types/database";

export type AdminDashboardStats = {
  totalEmails: number;
  totalMixes: number;
  pendingMixes: number;
  publishedEmbeds: number;
  publishedVideos: number;
  publishedPhotos: number;
  upcomingEvents: number;
};

const LOAD_ERROR =
  "Could not load data. Apply the admin RLS migration in Supabase and confirm your JWT includes app_metadata.role = admin.";

function emptyStats(): AdminDashboardStats {
  return {
    totalEmails: 0,
    totalMixes: 0,
    pendingMixes: 0,
    publishedEmbeds: 0,
    publishedVideos: 0,
    publishedPhotos: 0,
    upcomingEvents: 0,
  };
}

function firstErrorMessage(errors: Array<{ message?: string } | null>): string | null {
  const first = errors.find(Boolean);
  if (!first) return null;
  return first.message ?? LOAD_ERROR;
}

export async function loadAdminStats(
  supabase: SupabaseClient,
): Promise<{ stats: AdminDashboardStats; loadError: string | null }> {
  const nowIso = new Date().toISOString();

  const [
    emailsCountRes,
    mixesCountRes,
    pendingCountRes,
    publishedEmbedsCountRes,
    publishedVideosCountRes,
    publishedPhotosCountRes,
    upcomingEventsCountRes,
  ] = await Promise.all([
    supabase.from("emails").select("*", { count: "exact", head: true }),
    supabase.from("dj_mixes").select("*", { count: "exact", head: true }),
    supabase.from("dj_mixes").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("embedded_mixes").select("*", { count: "exact", head: true }).eq("published", true),
    supabase.from("videos").select("*", { count: "exact", head: true }).eq("published", true),
    supabase.from("photos").select("*", { count: "exact", head: true }).eq("published", true),
    supabase.from("events").select("*", { count: "exact", head: true }).gte("event_date", nowIso),
  ]);

  const loadError = firstErrorMessage([
    emailsCountRes.error,
    mixesCountRes.error,
    pendingCountRes.error,
    publishedEmbedsCountRes.error,
    publishedVideosCountRes.error,
    publishedPhotosCountRes.error,
    upcomingEventsCountRes.error,
  ]);

  if (loadError) {
    return { stats: emptyStats(), loadError };
  }

  return {
    stats: {
      totalEmails: emailsCountRes.count ?? 0,
      totalMixes: mixesCountRes.count ?? 0,
      pendingMixes: pendingCountRes.count ?? 0,
      publishedEmbeds: publishedEmbedsCountRes.count ?? 0,
      publishedVideos: publishedVideosCountRes.count ?? 0,
      publishedPhotos: publishedPhotosCountRes.count ?? 0,
      upcomingEvents: upcomingEventsCountRes.count ?? 0,
    },
    loadError: null,
  };
}

async function loadRows<T>(
  query: PromiseLike<{ data: T[] | null; error: { message?: string } | null }>,
): Promise<{ rows: T[]; loadError: string | null }> {
  const { data, error } = await query;
  if (error) {
    return { rows: [], loadError: error.message ?? LOAD_ERROR };
  }
  return { rows: data ?? [], loadError: null };
}

type DatedRow = { id: string; created_at: string };

/** Newest upload first, with id as a stable tiebreaker. */
export function sortNewestFirst<T extends DatedRow>(rows: T[]): T[] {
  return [...rows].sort((a, b) => {
    const byDate = b.created_at.localeCompare(a.created_at);
    if (byDate !== 0) return byDate;
    return b.id.localeCompare(a.id);
  });
}

export async function loadAdminEmails(supabase: SupabaseClient) {
  const result = await loadRows<TableRow<"emails">>(
    supabase
      .from("emails")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(150),
  );
  return { ...result, rows: sortNewestFirst(result.rows) };
}

export async function loadAdminMixes(supabase: SupabaseClient) {
  const result = await loadRows<TableRow<"dj_mixes">>(
    supabase
      .from("dj_mixes")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(150),
  );
  return { ...result, rows: sortNewestFirst(result.rows) };
}

export async function loadAdminEmbeddedMixes(supabase: SupabaseClient) {
  const result = await loadRows<TableRow<"embedded_mixes">>(
    supabase
      .from("embedded_mixes")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(150),
  );
  return { ...result, rows: sortNewestFirst(result.rows) };
}

export async function loadAdminVideos(supabase: SupabaseClient) {
  const result = await loadRows<TableRow<"videos">>(
    supabase.from("videos").select("*").order("created_at", { ascending: false }).limit(150),
  );
  return { ...result, rows: sortVideosByDate(result.rows) };
}

export async function loadAdminPhotos(supabase: SupabaseClient) {
  const result = await loadRows<TableRow<"photos">>(
    supabase.from("photos").select("*").order("created_at", { ascending: false }).limit(150),
  );
  return { ...result, rows: sortPhotoPostsByDate(result.rows) };
}

export async function loadAdminEvents(supabase: SupabaseClient) {
  const nowIso = new Date().toISOString();
  return loadRows<TableRow<"events">>(
    supabase
      .from("events")
      .select("*")
      .gte("event_date", nowIso)
      .order("sort_order", { ascending: true })
      .order("event_date", { ascending: true })
      .limit(150),
  );
}
