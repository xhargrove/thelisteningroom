import { buildCsv, csvResponse } from "@/lib/admin/csv";
import { requireAdminServiceRoleClient } from "@/lib/admin/require-admin";
import { sortVideosByDate } from "@/lib/videos/video-date";
import type { TableRow } from "@/types/database";

type VideoRow = TableRow<"videos">;

const COLUMNS: readonly (keyof VideoRow)[] = [
  "id",
  "title",
  "video_url",
  "thumbnail_url",
  "category",
  "published",
  "event_date",
  "created_at",
];

export async function GET() {
  try {
    const supabase = await requireAdminServiceRoleClient();
    const { data, error } = await supabase
      .from("videos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return new Response(error.message, { status: 500 });
    }

    return csvResponse(
      "videos.csv",
      buildCsv(sortVideosByDate((data ?? []) as VideoRow[]), COLUMNS),
    );
  } catch {
    return new Response("Unauthorized", { status: 401 });
  }
}
