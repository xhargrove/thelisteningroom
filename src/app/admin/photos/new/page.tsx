import type { Metadata } from "next";
import { AdminServiceRoleWarning } from "@/components/admin/admin-service-role-warning";
import { AdminShell } from "@/components/admin/admin-shell";
import { PhotosAddPanel } from "@/components/admin/dashboard-tables";
import { PHOTOS_SUBNAV } from "@/lib/admin/admin-nav";
import { isServiceRoleConfigured, requireAdminPageUser } from "@/lib/admin/require-admin-page";

export const metadata: Metadata = {
  title: "Add photo post · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminNewPhotoPage() {
  const user = await requireAdminPageUser();

  return (
    <AdminShell
      email={user.email}
      title="Add photo post"
      description="Create a gallery post with a share link and a showcase photo."
      subnav={PHOTOS_SUBNAV}
    >
      {!isServiceRoleConfigured() ? <AdminServiceRoleWarning /> : null}
      <div className="mt-8">
        <PhotosAddPanel />
      </div>
    </AdminShell>
  );
}
