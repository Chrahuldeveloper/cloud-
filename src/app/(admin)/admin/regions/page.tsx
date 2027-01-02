import { Suspense } from "react";
import type { Metadata } from "next";
import { RegionsManager } from "@/components/admin/regions-manager";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { getAdminRegions, requireAdmin } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Admin · Regions",
};

async function RegionsContent() {
  await requireAdmin("/admin/regions");
  const regions = await getAdminRegions();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#FAF6F0] sm:text-3xl">
          Datacenter Regions
        </h1>
        <p className="mt-1 text-sm text-[#A89F96]">
          Manage live vs. coming soon regions and latency labels.
        </p>
      </div>
      <RegionsManager initialRegions={regions} />
    </div>
  );
}

export default function AdminRegionsPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <RegionsContent />
    </Suspense>
  );
}
