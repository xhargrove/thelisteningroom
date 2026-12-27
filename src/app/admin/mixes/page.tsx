import type { Metadata } from "next";
import { AdminServiceRoleWarning } from "@/components/admin/admin-service-role-warning";
import { AdminShell } from "@/components/admin/admin-shell";
import { MixesTable } from "@/components/admin/dashboard-tables";
import { loadAdminMixes } from "@/lib/admin/load-dashboard";
import { isServiceRoleConfigured, requireAdminPageDb } from "@/lib/admin/require-admin-page";

export const metadata: Metadata = {
  title: "Mixes · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminMixesPage() {
  const { user, db } = await requireAdminPageDb();
  const { rows, loadError } = await loadAdminMixes(db);

  return (
    <AdminShell
      email={user.email}
      title="Mixes"
      description="Review DJ mix submissions, feature sets on the homepage, and delete spam."
      actions={
        <a href="/admin/export/mixes" className="ui-btn-ghost inline-flex items-center px-3 py-1.5">
          Export mixes CSV
        </a>
      }
    >
      {loadError ? (
        <p className="mt-6 rounded-lg border border-amber-500/30 bg-amber-950/25 px-4 py-3 text-sm text-amber-100">
          {loadError}
        </p>
      ) : null}
      {!isServiceRoleConfigured() ? <AdminServiceRoleWarning /> : null}
      <div className="mt-8">
        <MixesTable mixes={rows} />
      </div>
    </AdminShell>
  );
}
