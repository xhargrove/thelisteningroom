import type { Metadata } from "next";
import { AdminServiceRoleWarning } from "@/components/admin/admin-service-role-warning";
import { AdminShell } from "@/components/admin/admin-shell";
import { VideosAddPanel } from "@/components/admin/dashboard-tables";
import { VIDEOS_SUBNAV } from "@/lib/admin/admin-nav";
import { isServiceRoleConfigured, requireAdminPageUser } from "@/lib/admin/require-admin-page";
import { hasMuxCredentials } from "@/lib/mux/mux-api";

export const metadata: Metadata = {
  title: "Add video · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminNewVideoPage() {
  const user = await requireAdminPageUser();

  return (
    <AdminShell
      email={user.email}
      title="Add video"
      description="Set the event date, then upload a file or add a video by URL."
      subnav={VIDEOS_SUBNAV}
    >
      {!isServiceRoleConfigured() ? <AdminServiceRoleWarning /> : null}
      <div className="mt-8">
        <VideosAddPanel muxUploadEnabled={hasMuxCredentials()} />
      </div>
    </AdminShell>
  );
}
