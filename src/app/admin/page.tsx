import type { Metadata } from "next";
import { AdminHashRedirect } from "@/components/admin/admin-hash-redirect";
import { AdminServiceRoleWarning } from "@/components/admin/admin-service-role-warning";
import { AdminShell } from "@/components/admin/admin-shell";
import { DashboardStats } from "@/components/admin/dashboard-stats";
import { loadAdminStats } from "@/lib/admin/load-dashboard";
import { isServiceRoleConfigured, requireAdminPageDb } from "@/lib/admin/require-admin-page";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function AdminDeployHint() {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);
  const env = process.env.VERCEL_ENV;
  if (!sha) {
    return (
      <p className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-400">
        <span className="font-medium text-zinc-200">Local dev.</span> Production shows a 7-character{" "}
        <strong className="text-zinc-100">build id</strong> here so you can confirm Vercel matches Git (
        <code className="text-zinc-300">git rev-parse --short HEAD</code>).
      </p>
    );
  }
  return (
    <p className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-400">
      <span className="font-medium text-zinc-200">Deployed build {sha}</span>
      {env ? (
        <>
          {" "}
          <span className="text-zinc-500">({env})</span>
        </>
      ) : null}
      . If the admin tables look read-only, compare this id to your latest GitHub commit; redeploy from
      Vercel if it is behind.
    </p>
  );
}

export default async function AdminPage() {
  const { user, db } = await requireAdminPageDb();
  const dashboard = await loadAdminStats(db);

  return (
    <AdminShell
      email={user.email}
      title="Dashboard"
      actions={
        <>
          <a href="/admin/analyst" className="ui-btn-ghost inline-flex items-center px-3 py-1.5">
            App insights
          </a>
          <a href="/admin/export/emails" className="ui-btn-ghost inline-flex items-center px-3 py-1.5">
            Export emails CSV
          </a>
          <a href="/admin/export/mixes" className="ui-btn-ghost inline-flex items-center px-3 py-1.5">
            Export mixes CSV
          </a>
        </>
      }
    >
      <AdminHashRedirect />

      {dashboard.loadError ? (
        <p className="mt-6 rounded-lg border border-amber-500/30 bg-amber-950/25 px-4 py-3 text-sm text-amber-100">
          {dashboard.loadError}
        </p>
      ) : null}

      {!isServiceRoleConfigured() ? <AdminServiceRoleWarning /> : null}

      <div className="mt-8 space-y-6">
        <DashboardStats stats={dashboard.stats} />
        <p className="text-sm leading-relaxed text-zinc-400">
          Open a category above to manage that part of the site. Manager tables are wide: scroll
          horizontally (trackpad swipe or shift + mouse wheel) to reach every column, including{" "}
          <span className="text-zinc-200">Save</span>. Editable cells use light (zinc) input fields.
        </p>
        <AdminDeployHint />
      </div>
    </AdminShell>
  );
}
