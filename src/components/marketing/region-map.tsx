"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Activity, MapPin, Server, ShieldCheck } from "lucide-react";
import { DATACENTER_REGIONS } from "@/lib/constants";
import type { RegionGroup, ServerRegion } from "@/types/server.types";
import { cn } from "@/lib/utils";

type FilterKey = "all" | RegionGroup;

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All Regions" },
  { key: "asia", label: "Asia-Pacific" },
  { key: "europe", label: "Europe" },
  { key: "north-america", label: "North America" },
];

export function RegionMap({
  showFilters = false,
  showExtendedSpecs = false,
  regions = DATACENTER_REGIONS,
}: {
  showFilters?: boolean;
  showExtendedSpecs?: boolean;
  regions?: ServerRegion[];
}) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const sourceRegions = regions.length > 0 ? regions : DATACENTER_REGIONS;

  const filtered =
    filter === "all"
      ? sourceRegions
      : sourceRegions.filter((r) => r.group === filter);

  return (
    <div className="space-y-6">
      {showFilters && (
        <div className="inline-flex w-full overflow-x-auto rounded-xl border border-[#F5C542]/18 bg-[#0D0B0A] p-1 sm:w-auto">
          {FILTERS.map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                className={cn(
                  "relative min-h-[40px] rounded-lg px-4 text-sm font-medium whitespace-nowrap transition-colors",
                  active
                    ? "text-[#070606]"
                    : "text-[#A89F96] hover:text-[#FAF6F0]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="region-filter-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#FF4D1C] via-[#FF7A18] to-[#F5C542]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((region, idx) => (
          <motion.div
            key={region.id}
            layout
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{
              duration: 0.45,
              delay: idx * 0.05,
              ease: [0.22, 1, 0.36, 1],
            }}
            whileHover={{ y: -4 }}
            className="obsidian-panel group relative overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:border-[#F5C542]/40 hover:shadow-[0_18px_46px_-22px_rgba(255,93,26,0.32)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF4D1C]/20 to-[#F5C542]/12 text-[#FFD875] ring-1 ring-[#F5C542]/28">
                  <MapPin className="size-4.5" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-[#FAF6F0]">
                    {region.city}
                  </h3>
                  <p className="text-xs text-[#A89F96]">{region.country}</p>
                </div>
              </div>

              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider",
                  region.available
                    ? "border-[#F5C542]/35 bg-[#F5C542]/10 text-[#FFD875]"
                    : "border-white/15 bg-white/5 text-[#A89F96]"
                )}
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    region.available
                      ? "bg-[#FFD875] shadow-[0_0_8px_#FFD875]"
                      : "bg-[#8E847A]"
                  )}
                />
                {region.available ? "Live" : "Soon"}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F5C542]/12 pt-4">
              <span className="font-mono text-xs text-[#A89F96]">
                Code: <span className="text-[#FAF6F0]">{region.code}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A18]/28 bg-[#FF5D1A]/10 px-2.5 py-1 font-mono text-xs font-medium text-[#FFA366]">
                <Activity className="size-3" />
                {region.available ? `~${region.latencyMs}ms` : "Pending"}
              </span>
            </div>

            {showExtendedSpecs && (
              <div className="mt-4 space-y-2 rounded-xl border border-[#F5C542]/12 bg-[#0A0807] p-3 text-xs">
                <div className="flex items-center justify-between text-[#A89F96]">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5 text-[#F5C542]" />
                    Facility Rating
                  </span>
                  <span className="font-mono text-[#FAF6F0]">
                    {region.tier} · {region.uptimeSla}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#A89F96]">
                  <span className="flex items-center gap-1.5">
                    <Server className="size-3.5 text-[#FF7A18]" />
                    Backbone
                  </span>
                  <span className="font-mono text-[#FAF6F0]">
                    {region.networkSpeed}
                  </span>
                </div>
                <p className="border-t border-[#F5C542]/10 pt-2 font-mono text-[11px] text-[#8E847A]">
                  {region.facilities}
                </p>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
