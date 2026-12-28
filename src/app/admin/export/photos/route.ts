import { buildCsv, csvResponse } from "@/lib/admin/csv";
import { requireAdminServiceRoleClient } from "@/lib/admin/require-admin";
import type { TableRow } from "@/types/database";

type PhotoRow = TableRow<"photos">;

const COLUMNS = [
  "id",
  "title",
  "caption",
  "link_url",
  "media_urls",
  "published",
  "created_at",
] as const;

export async function GET() {
  try {
    const supabase = await requireAdminServiceRoleClient();
    const { data, error } = await supabase
      .from("photos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return new Response(error.message, { status: 500 });
    }

    const rows = ((data ?? []) as PhotoRow[]).map((row) => ({
      id: row.id,
      title: row.title,
      caption: row.caption ?? "",
      link_url: row.link_url ?? "",
      media_urls: Array.isArray(row.media_urls) ? row.media_urls.join("; ") : "",
      published: row.published,
      created_at: row.created_at,
    }));

    return csvResponse("photos.csv", buildCsv(rows, COLUMNS));
  } catch {
    return new Response("Unauthorized", { status: 401 });
  }
}
