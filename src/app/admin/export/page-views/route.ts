import { buildCsv, csvResponse } from "@/lib/admin/csv";
import { requireAdminServiceRoleClient } from "@/lib/admin/require-admin";
import type { TableRow } from "@/types/database";

type PageViewRow = TableRow<"page_views">;

const COLUMNS: readonly (keyof PageViewRow)[] = [
  "id",
  "path",
  "referrer",
  "visitor_id",
  "created_at",
];

export async function GET() {
  try {
    const supabase = await requireAdminServiceRoleClient();
    const { data, error } = await supabase
      .from("page_views")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20000);

    if (error) {
      return new Response(error.message, { status: 500 });
    }

    return csvResponse("page_views.csv", buildCsv((data ?? []) as PageViewRow[], COLUMNS));
  } catch {
    return new Response("Unauthorized", { status: 401 });
  }
}
