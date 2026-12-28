import { buildCsv, csvResponse } from "@/lib/admin/csv";
import { insightsExportRows } from "@/lib/admin/insights-export";
import { loadAnalystInsights } from "@/lib/admin/load-analyst-insights";
import { requireAdminServiceRoleClient } from "@/lib/admin/require-admin";

const COLUMNS = ["section", "metric", "value"] as const;

export async function GET() {
  try {
    const supabase = await requireAdminServiceRoleClient();
    const insights = await loadAnalystInsights(supabase);
    if (insights.loadError) {
      return new Response(insights.loadError, { status: 500 });
    }
    return csvResponse("site-stats.csv", buildCsv(insightsExportRows(insights), COLUMNS));
  } catch {
    return new Response("Unauthorized", { status: 401 });
  }
}
