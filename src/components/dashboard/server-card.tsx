import { Cpu, MemoryStick, Server } from "lucide-react";
import type { ServerStatus } from "@/types/server.types";
import { StatusBadge } from "./status-badge";

interface ServerCardProps {
  hostname: string;
  regionCode: string;
  specs: string;
  ipv4?: string | null;
  status?: ServerStatus;
  cpuUsagePct?: number;
  ramUsagePct?: number;
  monthlyUsd?: number;
}

export function ServerCard({
  hostname,
  regionCode,
  specs,
  ipv4,
  status = "provisioning",
  cpuUsagePct = 0,
  ramUsagePct = 0,
  monthlyUsd,
}: ServerCardProps) {
  return (
    <div className="obsidian-panel group flex h-full flex-col justify-between rounded-2xl p-5 transition-all duration-300 hover:border-[#F5C542]/38 hover:shadow-[0_18px_46px_-24px_rgba(255,77,28,0.32)]">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF4D1C]/20 to-[#F5C542]/12 text-[#FFD875] ring-1 ring-[#F5C542]/28">
              <Server className="size-4" />
            </span>
            <div className="min-w-0">
              <h3 className="truncate font-mono text-sm font-medium text-[#FAF6F0]">
                {hostname}
              </h3>
              <p className="text-xs text-[#A89F96]">{regionCode}</p>
            </div>
          </div>
          <StatusBadge status={status} />
        </div>

        <p className="mt-4 text-xs text-[#C9C0B7]">{specs}</p>
        <p className="mt-1 font-mono text-xs text-[#FFD875]">
          {ipv4 ?? "Allocating IPv4..."}
        </p>

        {status === "running" && (
          <div className="mt-4 space-y-2.5 border-t border-[#F5C542]/12 pt-4">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1 text-[#A89F96]">
                  <Cpu className="size-3 text-[#FF7A18]" /> CPU
                </span>
                <span className="font-mono text-[#FAF6F0]">{cpuUsagePct}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/6">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF4D1C] to-[#FF7A18]"
                  style={{ width: `${cpuUsagePct}%` }}
                />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1 text-[#A89F96]">
                  <MemoryStick className="size-3 text-[#F5C542]" /> RAM
                </span>
                <span className="font-mono text-[#FAF6F0]">{ramUsagePct}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/6">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF7A18] to-[#FFD875]"
                  style={{ width: `${ramUsagePct}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {monthlyUsd !== undefined && (
        <div className="mt-4 flex items-center justify-between border-t border-[#F5C542]/12 pt-3 text-xs">
          <span className="text-[#8E847A]">Monthly cap</span>
          <span className="font-mono font-semibold text-[#FAF6F0]">
            ${monthlyUsd}/mo
          </span>
        </div>
      )}
    </div>
  );
}
