import { Suspense } from "react";
import type { Metadata } from "next";
import { PlansManager } from "@/components/admin/plans-manager";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { getAdminPlans, requireAdmin } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Admin · VPS Plans",
};

async function PlansContent() {
  await requireAdmin("/admin/plans");
  const plans = await getAdminPlans();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#FAF6F0] sm:text-3xl">
          VPS Plans &amp; Pricing
        </h1>
        <p className="mt-1 text-sm text-[#A89F96]">
          Changes saved here immediately reflect on the public pricing and home
          pages.
        </p>
      </div>
      <PlansManager initialPlans={plans} />
    </div>
  );
}

export default function AdminPlansPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <PlansContent />
    </Suspense>
  );
}
