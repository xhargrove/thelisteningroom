import type { Metadata } from "next";
import { AdminServiceRoleWarning } from "@/components/admin/admin-service-role-warning";
import { AdminShell } from "@/components/admin/admin-shell";
import { EventsManager } from "@/components/admin/dashboard-tables";
import { EVENTS_SUBNAV } from "@/lib/admin/admin-nav";
import { loadAdminEvents } from "@/lib/admin/load-dashboard";
import { isServiceRoleConfigured, requireAdminPageDb } from "@/lib/admin/require-admin-page";

export const metadata: Metadata = {
  title: "Events · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const { user, db } = await requireAdminPageDb();
  const { rows, loadError } = await loadAdminEvents(db);

  return (
    <AdminShell
      email={user.email}
      title="Events"
      description="Edit, reorder, and remove upcoming events."
      subnav={EVENTS_SUBNAV}
      actions={
        <a href="/admin/export/events" className="ui-btn-ghost inline-flex items-center px-3 py-1.5">
          Export events CSV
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
        <EventsManager events={rows} />
      </div>
    </AdminShell>
  );
}
