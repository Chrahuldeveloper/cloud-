import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Server } from "lucide-react";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { ServerCard } from "@/components/dashboard/server-card";
import { buttonVariants } from "@/components/ui/button";
import { getUserInstances, requireUser } from "@/lib/dal";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Servers",
};

async function ServersContent() {
  await requireUser();
  const instances = await getUserInstances();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#FAF6F0] sm:text-3xl">
            Servers
          </h1>
          <p className="mt-1 text-sm text-[#A89F96]">
            Virtual private servers provisioned under your account.
          </p>
        </div>
        <Link
          href="/request"
          className={cn(
            buttonVariants(),
            "bg-flame-solid shadow-flame min-h-[42px] w-fit rounded-xl px-4 font-semibold text-[#070606]"
          )}
        >
          <Plus className="size-4" />
          Request Server
        </Link>
      </div>

      {instances.length === 0 ? (
        <div className="obsidian-panel flex flex-col items-center justify-center rounded-2xl p-12 text-center">
          <Server className="mb-4 size-8 text-[#F5C542]" />
          <h2 className="text-lg font-semibold text-[#FAF6F0]">
            No active servers yet
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-[#A89F96]">
            Submit a custom VPS request and our team will reply within 12 hours
            with your launch configuration and quote.
          </p>
          <Link
            href="/request"
            className={cn(
              buttonVariants(),
              "bg-flame-solid shadow-flame mt-5 min-h-[42px] rounded-xl px-5 font-semibold text-[#070606]"
            )}
          >
            Request a Server
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {instances.map((server) => (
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
      )}
    </div>
  );
}

export default function DashboardServersPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <ServersContent />
    </Suspense>
  );
}
