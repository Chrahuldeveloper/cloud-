import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { getAdminPlans, getAllServerRequests, requireAdmin } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Admin Overview",
};

async function AdminOverviewContent() {
  await requireAdmin("/admin");
  const [requests, plans] = await Promise.all([
    getAllServerRequests(),
    getAdminPlans(),
  ]);

  const activePlansCount = plans.filter((p) => p.isActive ?? true).length;
  const newCount = requests.filter((r) => r.status === "new").length;
  const pipelineRevenue = requests
    .filter((r) => r.status !== "closed")
    .reduce((sum, r) => sum + r.estimatedPriceUsd, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#FAF6F0] sm:text-3xl">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-[#A89F96]">
            Monitor incoming server requests, pipeline value, and live catalog.
          </p>
        </div>
        <Link
          href="/admin/requests"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FFD875] hover:underline"
        >
          Open Lead Queue
          <ArrowRight className="size-4" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="obsidian-panel rounded-2xl p-5">
          <p className="text-xs uppercase tracking-wider text-[#A89F96]">
            Total Requests
          </p>
          <p className="mt-2 text-3xl font-semibold text-flame-gold">
            {requests.length}
          </p>
        </div>
        <div className="obsidian-panel rounded-2xl p-5">
          <p className="text-xs uppercase tracking-wider text-[#A89F96]">
            New Leads
          </p>
          <p className="mt-2 text-3xl font-semibold text-[#FFA366]">
            {newCount}
          </p>
        </div>
        <div className="obsidian-panel rounded-2xl p-5">
          <p className="text-xs uppercase tracking-wider text-[#A89F96]">
            Active VPS Plans
          </p>
          <p className="mt-2 text-3xl font-semibold text-[#FAF6F0]">
            {activePlansCount}
          </p>
        </div>
        <div className="obsidian-panel rounded-2xl p-5">
          <p className="text-xs uppercase tracking-wider text-[#A89F96]">
            Est. Pipeline / mo
          </p>
          <p className="mt-2 text-3xl font-semibold text-[#FFD875]">
            ${pipelineRevenue.toFixed(0)}
          </p>
        </div>
      </div>

      <div className="obsidian-panel overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-[#F5C542]/14 px-5 py-4">
          <h2 className="text-base font-semibold text-[#FAF6F0]">
            Recent Requests
          </h2>
          <Link
            href="/admin/requests"
            className="text-xs font-medium text-[#FFD875] hover:underline"
          >
            View all →
          </Link>
        </div>
        {requests.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#A89F96]">
            No customer requests yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#F5C542]/12 bg-[#0D0B0A] font-mono text-xs uppercase tracking-wider text-[#A89F96]">
                  <th className="px-5 py-3">Ref</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Region</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Est./mo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5C542]/10">
                {requests.slice(0, 6).map((req) => (
                  <tr key={req.id} className="hover:bg-[#191411]">
                    <td className="px-5 py-3 font-mono text-xs text-[#FFD875]">
                      {req.referenceCode}
                    </td>
                    <td className="px-4 py-3 text-[#FAF6F0]">{req.fullName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#A89F96]">
                      {req.regionLabel}
                    </td>
                    <td className="px-4 py-3 capitalize text-[#C9C0B7]">
                      {req.status}
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-semibold text-[#FAF6F0]">
                      ${req.estimatedPriceUsd.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AdminOverviewContent />
    </Suspense>
  );
}
