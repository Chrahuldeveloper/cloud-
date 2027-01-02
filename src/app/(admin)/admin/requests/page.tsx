import { Suspense } from "react";
import type { Metadata } from "next";
import { RequestsManager } from "@/components/admin/requests-manager";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { getAllServerRequests, requireAdmin } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Admin · Requests",
};

async function RequestsContent() {
  await requireAdmin("/admin/requests");
  const requests = await getAllServerRequests();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#FAF6F0] sm:text-3xl">
          Customer Requests
        </h1>
        <p className="mt-1 text-sm text-[#A89F96]">
          Review specs, update lead statuses, add internal notes, and reply
          within 12 hours.
        </p>
      </div>
      <RequestsManager initialRequests={requests} />
    </div>
  );
}

export default function AdminRequestsPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <RequestsContent />
    </Suspense>
  );
}
