import { buildCsv, csvResponse } from "@/lib/admin/csv";
import { requireAdminServiceRoleClient } from "@/lib/admin/require-admin";
import type { TableRow } from "@/types/database";

type EventRow = TableRow<"events">;

const COLUMNS: readonly (keyof EventRow)[] = [
  "id",
  "title",
  "event_date",
  "location",
  "description",
  "rsvp_link",
  "flyer_image_url",
  "sort_order",
  "created_at",
];

export async function GET() {
  try {
    const supabase = await requireAdminServiceRoleClient();
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .order("event_date", { ascending: false });

    if (error) {
      return new Response(error.message, { status: 500 });
    }

    return csvResponse("events.csv", buildCsv((data ?? []) as EventRow[], COLUMNS));
  } catch {
    return new Response("Unauthorized", { status: 401 });
  }
}
