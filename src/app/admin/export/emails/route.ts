import { buildCsv, csvResponse } from "@/lib/admin/csv";
import { sortNewestFirst } from "@/lib/admin/load-dashboard";
import { requireAdminServiceRoleClient } from "@/lib/admin/require-admin";
import { formatEmailRole } from "@/lib/email-signup/roles";
import type { TableRow } from "@/types/database";

type EmailRow = TableRow<"emails">;

const EMAIL_COLUMNS = [
  "id",
  "name",
  "email",
  "role",
  "source",
  "phone",
  "sms_opt_in",
  "city",
  "interests",
  "created_at",
] as const;

export async function GET() {
  try {
    const supabase = await requireAdminServiceRoleClient();
    const { data, error } = await supabase
      .from("emails")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });

    if (error) {
      return new Response(error.message, { status: 500 });
    }

    const rows = sortNewestFirst((data ?? []) as EmailRow[]).map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      role: formatEmailRole(row.role),
      source: row.source ?? "",
      phone: row.phone ?? "",
      sms_opt_in: row.sms_opt_in ?? false,
      city: row.city ?? "",
      interests: Array.isArray(row.interests) ? row.interests.join("; ") : "",
      created_at: row.created_at,
    }));

    const csv = buildCsv(rows, EMAIL_COLUMNS);
    return csvResponse("emails.csv", csv);
  } catch {
    return new Response("Unauthorized", { status: 401 });
  }
}
