import type { Metadata } from "next";
import { AnalystInsightsPanel } from "@/components/admin/analyst-insights-panel";
import { AdminShell } from "@/components/admin/admin-shell";
import { loadAnalystInsights } from "@/lib/admin/load-analyst-insights";
import { requireAdminPageDb } from "@/lib/admin/require-admin-page";

export const metadata: Metadata = {
  title: "Insights · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminAnalystPage() {
  const { user, db } = await requireAdminPageDb();
  const insights = await loadAnalystInsights(db);

  return (
    <AdminShell
      email={user.email}
      title="App insights"
      description="Site traffic, growth windows, inventory, store sales, and CSV or PDF downloads."
    >
      {insights.loadError ? (
        <p className="mt-8 rounded-lg border border-amber-500/30 bg-amber-950/25 px-4 py-3 text-sm text-amber-100">
          {insights.loadError}
        </p>
      ) : null}

      <div className="mt-10">
        <AnalystInsightsPanel data={insights} />
      </div>
    </AdminShell>
  );
}
