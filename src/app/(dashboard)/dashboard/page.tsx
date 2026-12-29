import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ServerCard } from "@/components/dashboard/server-card";
import { buttonVariants } from "@/components/ui/button";
import { MOCK_SERVERS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dashboard",
};

const SUMMARY_STATS = [
  { label: "Active Instances", value: "2", hint: "1 provisioning in sgp1" },
  { label: "Available Balance", value: "$120.00", hint: "Prepaid mock credit" },
  { label: "Month-to-Date Spend", value: "$42.00", hint: "Hourly cap protected" },
];

export default function DashboardOverviewPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#FAF6F0] sm:text-3xl">
            Overview
          </h1>
          <p className="mt-1 text-sm text-[#A89F96]">
            Lightweight UI preview using mock server and billing telemetry.
          </p>
        </div>
        <Link
          href="/pricing#builder"
          className={cn(
            buttonVariants({ size: "sm" }),
            "bg-flame-solid shadow-flame min-h-[40px] w-fit rounded-xl px-4 font-semibold text-[#070606]"
          )}
        >
          Build New Server
          <ArrowRight className="size-4" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {SUMMARY_STATS.map((stat) => (
          <div key={stat.label} className="obsidian-panel rounded-2xl p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-[#A89F96]">
              {stat.label}
            </p>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-flame-gold">
              {stat.value}
            </p>
            <p className="mt-1 font-mono text-[11px] text-[#8E847A]">
              {stat.hint}
            </p>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight text-[#FAF6F0]">
            Instances
          </h2>
          <Link
            href="/dashboard/servers"
            className="text-xs font-medium text-[#FFD875] hover:underline"
          >
            View all →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MOCK_SERVERS.map((server) => (
            <ServerCard
              key={server.id}
              hostname={server.hostname}
              regionCode={server.regionCode}
              specs={server.specs}
              ipv4={server.ipv4Address}
              status={server.status}
              cpuUsagePct={server.cpuUsagePct}
              ramUsagePct={server.ramUsagePct}
              monthlyUsd={server.monthlyUsd}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
