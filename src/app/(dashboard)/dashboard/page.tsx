import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Server, Sparkles } from "lucide-react";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { ServerCard } from "@/components/dashboard/server-card";
import { buttonVariants } from "@/components/ui/button";
import {
  getMySubmittedRequests,
  getUserInstances,
  getUserInvoices,
  requireUser,
} from "@/lib/dal";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My Account",
};

const REQUEST_STATUS_STYLES = {
  new: "border-[#FF7A18]/45 bg-[#FF5D1A]/15 text-[#FFA366]",
  contacted: "border-[#F5C542]/40 bg-[#F5C542]/12 text-[#FFD875]",
  quoted: "border-sky-400/35 bg-sky-500/12 text-sky-300",
  provisioned: "border-emerald-400/35 bg-emerald-500/12 text-emerald-300",
  closed: "border-white/15 bg-white/5 text-[#A89F96]",
} as const;

async function OverviewContent() {
  await requireUser();
  const [instances, invoices, requests] = await Promise.all([
    getUserInstances(),
    getUserInvoices(),
    getMySubmittedRequests(),
  ]);

  const activeInstances = instances.filter((i) => i.status !== "terminated");
  const hasActiveServers = activeInstances.length > 0;
  const monthlySpend = activeInstances.reduce(
    (sum, i) => sum + i.monthlyPriceUsd,
    0
  );
  const pendingTotal = invoices
    .filter((inv) => inv.status === "pending")
    .reduce((sum, inv) => sum + Number(inv.amount_usd), 0);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#FAF6F0] sm:text-3xl">
            My Account
          </h1>
          <p className="mt-1 text-sm text-[#A89F96]">
            Track your server requests and active Veltro infrastructure.
          </p>
        </div>
        <Link
          href="/request"
          className={cn(
            buttonVariants({ size: "sm" }),
            "bg-flame-solid shadow-flame min-h-[40px] w-fit rounded-xl px-4 font-semibold text-[#070606]"
          )}
        >
          Request Server
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {hasActiveServers ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="obsidian-panel rounded-2xl p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-[#A89F96]">
                Active Instances
              </p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-flame-gold">
                {activeInstances.length}
              </p>
            </div>
            <div className="obsidian-panel rounded-2xl p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-[#A89F96]">
                Monthly Run Rate
              </p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-[#FAF6F0]">
                ${monthlySpend.toFixed(2)}
              </p>
            </div>
            <div className="obsidian-panel rounded-2xl p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-[#A89F96]">
                Pending Invoices
              </p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-[#FFD875]">
                ${pendingTotal.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold tracking-tight text-[#FAF6F0]">
                Active Servers
              </h2>
              <Link
                href="/dashboard/servers"
                className="text-xs font-medium text-[#FFD875] hover:underline"
              >
                View all →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {activeInstances.slice(0, 6).map((server) => (
                <ServerCard
                  key={server.id}
                  hostname={server.hostname}
                  regionCode={server.regionLabel}
                  specs={server.specs}
                  osName={server.osName}
                  ipv4={server.ipAddress}
                  status={server.status}
                  monthlyUsd={server.monthlyPriceUsd}
                />
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="obsidian-panel relative overflow-hidden rounded-3xl p-8 text-center sm:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-52 w-3/4 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,77,28,0.22),transparent_70%)] blur-3xl"
          />
          <div className="relative mx-auto max-w-lg">
            <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF4D1C]/20 to-[#F5C542]/15 text-[#FFD875] ring-1 ring-[#F5C542]/35">
              <Server className="size-6" />
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C542]/30 bg-[#F5C542]/10 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[#FFD875]">
              <Sparkles className="size-3" />
              Early Access Launch
            </span>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[#FAF6F0]">
              No active servers yet
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#A89F96]">
              Submit a custom VPS request and our team will reply within{" "}
              <strong className="text-[#FFD875]">12 hours</strong> with your
              tailored quote and provisioning details.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/request"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "bg-flame-solid shadow-flame min-h-[46px] rounded-xl px-6 font-semibold text-[#070606]"
                )}
              >
                Request a Server
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/pricing"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "min-h-[46px] rounded-xl border-[#F5C542]/28 bg-[#0D0B0A] px-6 text-[#FAF6F0] hover:text-[#FFD875]"
                )}
              >
                Explore Plans
              </Link>
            </div>
          </div>
        </div>
      )}

      {requests.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-[#FAF6F0]">
              <Clock className="size-4 text-[#F5C542]" />
              Your Submitted Requests
            </h2>
            <span className="font-mono text-xs text-[#8E847A]">
              Response within 12h
            </span>
          </div>

          <div className="obsidian-panel overflow-hidden rounded-2xl">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#F5C542]/14 bg-[#0D0B0A] font-mono text-xs uppercase tracking-wider text-[#FFD875]">
                    <th className="px-5 py-3.5 font-medium">Reference</th>
                    <th className="px-4 py-3.5 font-medium">Configuration</th>
                    <th className="px-4 py-3.5 font-medium">Region</th>
                    <th className="px-4 py-3.5 font-medium">Status</th>
                    <th className="px-5 py-3.5 text-right font-medium">
                      Est. / mo
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5C542]/10">
                  {requests.map((req) => (
                    <tr key={req.id} className="hover:bg-[#191411]">
                      <td className="px-5 py-3.5 font-mono text-xs text-[#FFD875]">
                        {req.referenceCode}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#FAF6F0]">
                        {req.specs}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#A89F96]">
                        {req.regionLabel}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[11px] capitalize",
                            REQUEST_STATUS_STYLES[req.status]
                          )}
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#FAF6F0]">
                        ${req.estimatedPriceUsd.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardOverviewPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <OverviewContent />
    </Suspense>
  );
}
