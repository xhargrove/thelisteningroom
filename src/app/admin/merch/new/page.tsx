import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { MerchProductForm } from "@/components/admin/merch-product-form";
import { SectionCard } from "@/components/admin/section-card";
import { MERCH_SUBNAV } from "@/lib/admin/admin-nav";
import { requireAdminPageUser } from "@/lib/admin/require-admin-page";

export const metadata: Metadata = {
  title: "Add product · Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminNewMerchPage() {
  const user = await requireAdminPageUser();

  return (
    <AdminShell
      email={user.email}
      title="Add product"
      description="Add a new TLX Store product with photos, price, and sizes."
      subnav={MERCH_SUBNAV}
    >
      <div className="mt-10">
        <SectionCard id="add-product" title="New product" description="Hidden products are not visible in the shop.">
          <MerchProductForm />
        </SectionCard>
      </div>
    </AdminShell>
  );
}
