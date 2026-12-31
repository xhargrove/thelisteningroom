import type { Metadata } from "next";
import { AdminServiceRoleWarning } from "@/components/admin/admin-service-role-warning";
import { AdminShell } from "@/components/admin/admin-shell";
import { EventsAddPanel } from "@/components/admin/dashboard-tables";
import { EVENTS_SUBNAV } from "@/lib/admin/admin-nav";
import { isServiceRoleConfigured, requireAdminPageUser } from "@/lib/admin/require-admin-page";

export const metadata: Metadata = {
  title: "Add event · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminNewEventPage() {
  const user = await requireAdminPageUser();

  return (
    <AdminShell
      email={user.email}
      title="Add event"
      description="Create a new event with date, flyer, and RSVP link."
      subnav={EVENTS_SUBNAV}
    >
      {!isServiceRoleConfigured() ? <AdminServiceRoleWarning /> : null}
      <div className="mt-8">
        <EventsAddPanel />
      </div>
    </AdminShell>
  );
}
