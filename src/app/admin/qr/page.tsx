import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminLogoutButton } from "@/components/admin/admin-logout-button";
import { QrGenerator } from "@/components/admin/qr-generator";
import { isAdminUser } from "@/lib/auth/is-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "QR codes · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminQrPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAdminUser(user)) {
    redirect("/admin/login");
  }

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://thelisteningroomatl.com"
  ).replace(/\/$/, "");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <nav className="mb-3 text-sm">
            <Link href="/admin" className="text-zinc-400 transition hover:text-white">
              ← Dashboard
            </Link>
          </nav>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Signup QR codes</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">
            Make a tagged QR for each flyer, venue, or event. Every scan opens the signup page and the
            tag is saved with the signup, so{" "}
            <Link href="/admin/analyst" className="text-accent hover:underline">
              App insights
            </Link>{" "}
            can show which placements bring in the most people.
          </p>
          <p className="mt-1 text-sm text-zinc-500">{user.email}</p>
        </div>
        <AdminLogoutButton />
      </div>

      <div className="mt-10">
        <QrGenerator siteUrl={siteUrl} />
      </div>
    </div>
  );
}
