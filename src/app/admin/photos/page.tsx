import type { Metadata } from "next";
import { AdminServiceRoleWarning } from "@/components/admin/admin-service-role-warning";
import { AdminShell } from "@/components/admin/admin-shell";
import { PhotosManager } from "@/components/admin/dashboard-tables";
import { PHOTOS_SUBNAV } from "@/lib/admin/admin-nav";
import { loadAdminPhotos } from "@/lib/admin/load-dashboard";
import { isServiceRoleConfigured, requireAdminPageDb } from "@/lib/admin/require-admin-page";

export const metadata: Metadata = {
  title: "Photos · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPhotosPage() {
  const { user, db } = await requireAdminPageDb();
  const { rows, loadError } = await loadAdminPhotos(db);

  return (
    <AdminShell
      email={user.email}
      title="Photo posts"
      description="Set each post date to keep the gallery in order, and upload a showcase photo for each link."
      subnav={PHOTOS_SUBNAV}
      actions={
        <a href="/admin/export/photos" className="ui-btn-ghost inline-flex items-center px-3 py-1.5">
          Export photos CSV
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
        <PhotosManager photos={rows} />
      </div>
    </AdminShell>
  );
}
