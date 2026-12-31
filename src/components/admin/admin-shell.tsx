import type { ReactNode } from "react";
import { AdminLogoutButton } from "@/components/admin/admin-logout-button";
import { AdminSubnav, type AdminSubnavLink } from "@/components/admin/admin-subnav";
import { DashboardNav } from "@/components/admin/dashboard-nav";

export function AdminShell({
  email,
  title,
  description,
  actions,
  subnav,
  children,
}: {
  email: string | undefined;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  subnav?: AdminSubnavLink[];
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h1>
          {description ? (
            <div className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">{description}</div>
          ) : null}
          <p className="mt-2 text-sm text-zinc-400">{email}</p>
          {actions ? <div className="mt-4 flex flex-wrap gap-2">{actions}</div> : null}
        </div>
        <AdminLogoutButton />
      </div>

      <div className="mt-6">
        <DashboardNav />
        {subnav?.length ? <AdminSubnav links={subnav} /> : null}
      </div>

      {children}
    </div>
  );
}
