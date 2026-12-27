import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { QrGenerator } from "@/components/admin/qr-generator";
import { requireAdminPageUser } from "@/lib/admin/require-admin-page";

export const metadata: Metadata = {
  title: "QR codes · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminQrPage() {
  const user = await requireAdminPageUser();

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://thelisteningroomatl.com"
  ).replace(/\/$/, "");

  return (
    <AdminShell
      email={user.email}
      title="Signup QR codes"
      description={
        <>
          Make a tagged QR for each flyer, venue, or event. Every scan opens the signup page and the
          tag is saved with the signup, so{" "}
          <Link href="/admin/analyst" className="text-accent hover:underline">
            App insights
          </Link>{" "}
          can show which placements bring in the most people.
        </>
      }
    >
      <div className="mt-10">
        <QrGenerator siteUrl={siteUrl} />
      </div>
    </AdminShell>
  );
}
