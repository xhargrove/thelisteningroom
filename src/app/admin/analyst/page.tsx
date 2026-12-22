import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AnalystInsightsPanel } from "@/components/admin/analyst-insights-panel";
import { AdminLogoutButton } from "@/components/admin/admin-logout-button";
import { isAdminUser } from "@/lib/auth/is-admin";
import { loadAnalystInsights } from "@/lib/admin/load-analyst-insights";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service";

export const metadata: Metadata = {
  title: "Insights · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminAnalystPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAdminUser(user)) {
    redirect("/admin/login");
  }

  const adminDb = createSupabaseServiceRoleClient();
  const insights = await loadAnalystInsights(adminDb);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <nav className="mb-3 text-sm">
            <Link href="/admin" className="text-zinc-400 transition hover:text-white">
              ← Dashboard
            </Link>
          </nav>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">App insights</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">
            Database-backed snapshot for operations: growth windows, inventory, deploy fingerprint, and
            integration health.
          </p>
          <p className="mt-1 text-sm text-zinc-500">{user.email}</p>
        </div>
        <AdminLogoutButton />
      </div>

      {insights.loadError ? (
        <p className="mt-8 rounded-lg border border-amber-500/30 bg-amber-950/25 px-4 py-3 text-sm text-amber-100">
          {insights.loadError}
        </p>
      ) : null}

      <div className="mt-10">
        <AnalystInsightsPanel data={insights} />
      </div>
    </div>
  );
}
