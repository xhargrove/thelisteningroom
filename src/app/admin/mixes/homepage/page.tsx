import type { Metadata } from "next";
import { AdminServiceRoleWarning } from "@/components/admin/admin-service-role-warning";
import { AdminShell } from "@/components/admin/admin-shell";
import { EmbeddedMixesManager } from "@/components/admin/dashboard-tables";
import { MIXES_SUBNAV } from "@/lib/admin/admin-nav";
import { loadAdminEmbeddedMixes } from "@/lib/admin/load-dashboard";
import { isServiceRoleConfigured, requireAdminPageDb } from "@/lib/admin/require-admin-page";

export const metadata: Metadata = {
  title: "Homepage mixes · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminHomepageMixesPage() {
  const { user, db } = await requireAdminPageDb();
  const { rows, loadError } = await loadAdminEmbeddedMixes(db);

  return (
    <AdminShell
      email={user.email}
      title="Homepage mixes"
      description="Embed Mixcloud, SoundCloud, and YouTube mixes on the homepage."
      subnav={MIXES_SUBNAV}
    >
      {loadError ? (
        <p className="mt-6 rounded-lg border border-amber-500/30 bg-amber-950/25 px-4 py-3 text-sm text-amber-100">
          {loadError}
        </p>
      ) : null}
      {!isServiceRoleConfigured() ? <AdminServiceRoleWarning /> : null}
      <div className="mt-8">
        <EmbeddedMixesManager mixes={rows} />
      </div>
    </AdminShell>
  );
}
