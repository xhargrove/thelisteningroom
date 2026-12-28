import type { Metadata } from "next";
import { AdminServiceRoleWarning } from "@/components/admin/admin-service-role-warning";
import { AdminShell } from "@/components/admin/admin-shell";
import { EmailsTable } from "@/components/admin/dashboard-tables";
import { loadAdminEmails } from "@/lib/admin/load-dashboard";
import { isServiceRoleConfigured, requireAdminPageDb } from "@/lib/admin/require-admin-page";

export const metadata: Metadata = {
  title: "Emails · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminEmailsPage() {
  const { user, db } = await requireAdminPageDb();
  const { rows, loadError } = await loadAdminEmails(db);

  return (
    <AdminShell
      email={user.email}
      title="Emails"
      description="Newsletter and signup addresses. Newest uploads appear first."
      actions={
        <a href="/admin/export/emails" className="ui-btn-ghost inline-flex items-center px-3 py-1.5">
          Export emails CSV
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
        <EmailsTable emails={rows} />
      </div>
    </AdminShell>
  );
}
