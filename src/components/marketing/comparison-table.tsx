import { Check } from "lucide-react";
import { ALL_PLANS } from "@/lib/constants";
import type { ServerPlan } from "@/types/server.types";
import { cn } from "@/lib/utils";

export function ComparisonTable({
  plans = ALL_PLANS,
}: {
  plans?: ServerPlan[];
}) {
  const rows = plans.length > 0 ? plans : ALL_PLANS;
  return (
    <div className="obsidian-panel overflow-hidden rounded-2xl">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#F5C542]/18 bg-[#0D0B0A]/95 text-xs uppercase tracking-wider text-[#FFD875]">
              <th className="sticky top-0 z-10 bg-[#0D0B0A] px-5 py-4 font-mono font-medium">
                Plan
              </th>
              <th className="sticky top-0 z-10 bg-[#0D0B0A] px-4 py-4 font-mono font-medium">
                Type
              </th>
              <th className="sticky top-0 z-10 bg-[#0D0B0A] px-4 py-4 font-mono font-medium">
                vCPU
              </th>
              <th className="sticky top-0 z-10 bg-[#0D0B0A] px-4 py-4 font-mono font-medium">
                RAM
              </th>
              <th className="sticky top-0 z-10 bg-[#0D0B0A] px-4 py-4 font-mono font-medium">
                NVMe Storage
              </th>
              <th className="sticky top-0 z-10 bg-[#0D0B0A] px-4 py-4 font-mono font-medium">
                Bandwidth
              </th>
              <th className="sticky top-0 z-10 bg-[#0D0B0A] px-4 py-4 font-mono font-medium">
                DDoS
              </th>
              <th className="sticky top-0 z-10 bg-[#0D0B0A] px-5 py-4 text-right font-mono font-medium">
                Monthly
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5C542]/10">
            {rows.map((plan) => (
              <tr
                key={plan.id}
                className={cn(
                  "transition-colors hover:bg-[#1B1512]/80",
                  plan.highlighted && "bg-[#FF5D1A]/[0.06]"
                )}
              >
                <td className="px-5 py-4 font-medium text-[#FAF6F0]">
                  <div className="flex items-center gap-2">
                    <span>{plan.name}</span>
                    {plan.badge && (
                      <span className="rounded-full border border-[#F5C542]/35 bg-[#F5C542]/12 px-2 py-0.5 font-mono text-[10px] text-[#FFD875]">
                        {plan.badge}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-4 capitalize text-[#A89F96]">
                  {plan.category}
                </td>
                <td className="px-4 py-4 font-mono text-[#FAF6F0]">
                  {plan.vcpu} vCPU
                </td>
                <td className="px-4 py-4 font-mono font-medium text-[#FFD875]">
                  {plan.memoryGb} GB
                </td>
                <td className="px-4 py-4 font-mono text-[#FAF6F0]">
                  {plan.storageGb >= 1024 ? "1 TB" : `${plan.storageGb} GB`}
                </td>
                <td className="px-4 py-4 font-mono text-[#A89F96]">
                  {plan.bandwidthTb} TB @ {plan.portSpeedGbps} Gbps
                </td>
                <td className="px-4 py-4">
                  <span className="inline-flex items-center gap-1 text-xs text-[#FFD875]">
                    <Check className="size-3.5" />
                    Included
                  </span>
                </td>
                <td className="px-5 py-4 text-right font-mono font-semibold text-[#FAF6F0]">
                  ${plan.priceMonthlyUsd}
                  <span className="text-xs font-normal text-[#8E847A]">/mo</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
