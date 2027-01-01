import type { Metadata } from "next";
import { AdminServiceRoleWarning } from "@/components/admin/admin-service-role-warning";
import { AdminShell } from "@/components/admin/admin-shell";
import { VideosManager } from "@/components/admin/dashboard-tables";
import { VIDEOS_SUBNAV } from "@/lib/admin/admin-nav";
import { loadAdminVideos } from "@/lib/admin/load-dashboard";
import { isServiceRoleConfigured, requireAdminPageDb } from "@/lib/admin/require-admin-page";

export const metadata: Metadata = {
  title: "Videos · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminVideosPage() {
  const { user, db } = await requireAdminPageDb();
  const { rows, loadError } = await loadAdminVideos(db);

  return (
    <AdminShell
      email={user.email}
      title="Videos"
      description="Set each video date to keep the library in order, then publish or edit clips."
      subnav={VIDEOS_SUBNAV}
      actions={
        <a href="/admin/export/videos" className="ui-btn-ghost inline-flex items-center px-3 py-1.5">
          Export videos CSV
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
        <VideosManager videos={rows} />
      </div>
    </AdminShell>
  );
}
