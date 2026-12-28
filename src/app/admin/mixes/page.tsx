import type { Metadata } from "next";
import { AdminServiceRoleWarning } from "@/components/admin/admin-service-role-warning";
import { AdminShell } from "@/components/admin/admin-shell";
import { EmbeddedMixesManager, MixesTable } from "@/components/admin/dashboard-tables";
import { loadAdminEmbeddedMixes, loadAdminMixes } from "@/lib/admin/load-dashboard";
import { isServiceRoleConfigured, requireAdminPageDb } from "@/lib/admin/require-admin-page";

export const metadata: Metadata = {
  title: "Mixes · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminMixesPage() {
  const { user, db } = await requireAdminPageDb();
  const [{ rows, loadError }, embeds] = await Promise.all([
    loadAdminMixes(db),
    loadAdminEmbeddedMixes(db),
  ]);

  return (
    <AdminShell
      email={user.email}
      title="Mixes"
      description="Embed Mixcloud, SoundCloud, and YouTube mixes on the homepage, then review public submissions. Newest uploads appear first."
      actions={
        <a href="/admin/export/mixes" className="ui-btn-ghost inline-flex items-center px-3 py-1.5">
          Export mixes CSV
        </a>
      }
    >
      {loadError || embeds.loadError ? (
        <p className="mt-6 rounded-lg border border-amber-500/30 bg-amber-950/25 px-4 py-3 text-sm text-amber-100">
          {loadError ?? embeds.loadError}
        </p>
      ) : null}
      {!isServiceRoleConfigured() ? <AdminServiceRoleWarning /> : null}
      <div className="mt-8 space-y-8">
        <EmbeddedMixesManager mixes={embeds.rows} />
        <MixesTable mixes={rows} />
      </div>
    </AdminShell>
  );
}
