import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { ServerCard } from "@/components/dashboard/server-card";
import { Button } from "@/components/ui/button";
import { MOCK_SERVERS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Servers",
};

export default function DashboardServersPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#FAF6F0] sm:text-3xl">
            Servers
          </h1>
          <p className="mt-1 text-sm text-[#A89F96]">
            Mock VPS instances ready for future wiring to{" "}
            <code className="text-[#FFD875]">src/services/hypervisor.service.ts</code>.
          </p>
        </div>
        <Button
          disabled
          className="bg-flame-solid shadow-flame min-h-[42px] w-fit rounded-xl px-4 font-semibold text-[#070606] opacity-75"
        >
          <Plus className="size-4" />
          Deploy Server (Stub)
        </Button>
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
  );
}
