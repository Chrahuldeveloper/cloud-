"use client";

import { useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, MapPin, Pencil, Plus, X } from "lucide-react";
import {
  toggleRegionStatusAction,
  upsertRegionAction,
} from "@/actions/admin.actions";
import type { RegionGroup, ServerRegion } from "@/types/server.types";
import { useToast } from "@/components/shared/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface DraftRegion {
  id?: string;
  code: string;
  name: string;
  country: string;
  city: string;
  group: RegionGroup;
  tier: "Tier III" | "Tier IV";
  status: "live" | "coming_soon";
  latencyMs: number;
  uptimeSla: string;
  networkSpeed: string;
  facilities: string;
}

const EMPTY_REGION: DraftRegion = {
  code: "",
  name: "",
  country: "",
  city: "",
  group: "asia",
  tier: "Tier IV",
  status: "live",
  latencyMs: 15,
  uptimeSla: "99.99%",
  networkSpeed: "40 Gbps",
  facilities: "",
};

export function RegionsManager({
  initialRegions,
}: {
  initialRegions: ServerRegion[];
}) {
  const { toast } = useToast();
  const [regions, setRegions] = useState(initialRegions);
  const [draft, setDraft] = useState<DraftRegion | null>(null);
  const [isPending, startTransition] = useTransition();

  const openEdit = (r: ServerRegion) => {
    setDraft({
      id: r.id,
      code: r.code,
      name: r.name,
      country: r.country,
      city: r.city,
      group: r.group,
      tier: r.tier,
      status: r.available ? "live" : "coming_soon",
      latencyMs: r.latencyMs,
      uptimeSla: r.uptimeSla,
      networkSpeed: r.networkSpeed,
      facilities: r.facilities,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;

    startTransition(async () => {
      const res = await upsertRegionAction(draft);
      if (!res.ok) {
        toast({ title: "Save failed", description: res.error, variant: "error" });
        return;
      }
      toast({ title: res.message ?? "Region saved", variant: "success" });
      setDraft(null);
      window.location.reload();
    });
  };

  const handleToggle = (r: ServerRegion) => {
    const next = r.available ? "coming_soon" : "live";
    startTransition(async () => {
      const res = await toggleRegionStatusAction(r.id, next);
      if (!res.ok) {
        toast({ title: "Failed", description: res.error, variant: "error" });
        return;
      }
      setRegions((prev) =>
        prev.map((item) =>
          item.id === r.id ? { ...item, available: next === "live" } : item
        )
      );
      toast({ title: res.message ?? "Updated", variant: "success" });
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button
          type="button"
          onClick={() => setDraft({ ...EMPTY_REGION })}
          className="bg-flame-solid shadow-flame min-h-[42px] rounded-xl px-4 font-semibold text-[#070606]"
        >
          <Plus className="size-4" />
          Add Region
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {regions.map((region) => (
          <div
            key={region.id}
            className="obsidian-panel flex flex-col justify-between rounded-2xl p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-[#FF5D1A]/15 text-[#FFD875] ring-1 ring-[#F5C542]/28">
                    <MapPin className="size-4" />
                  </span>
                  <div>
                    <h3 className="font-semibold text-[#FAF6F0]">
                      {region.city}
                    </h3>
                    <p className="text-xs text-[#A89F96]">
                      {region.country} ·{" "}
                      <span className="font-mono">{region.code}</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openEdit(region)}
                  className="inline-flex size-8 items-center justify-center rounded-lg border border-[#F5C542]/20 bg-[#0D0B0A] text-[#FFD875]"
                >
                  <Pencil className="size-3.5" />
                </button>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs text-[#A89F96]">
                <span>Latency</span>
                <span className="font-mono text-[#FFD875]">
                  ~{region.latencyMs}ms
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-xs text-[#A89F96]">
                <span>Rating</span>
                <span className="font-mono text-[#FAF6F0]">
                  {region.tier} · {region.networkSpeed}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={isPending}
              onClick={() => handleToggle(region)}
              className={cn(
                "mt-4 min-h-[38px] w-full rounded-xl border font-mono text-xs font-medium transition-colors",
                region.available
                  ? "border-[#F5C542]/35 bg-[#F5C542]/12 text-[#FFD875]"
                  : "border-white/15 bg-white/5 text-[#A89F96]"
              )}
            >
              {region.available ? "LIVE (click to set Soon)" : "COMING SOON (click to set Live)"}
            </button>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {draft && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setDraft(null)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSave}
              className="obsidian-panel relative my-auto w-full max-w-lg space-y-4 rounded-2xl p-6 shadow-gold-glow"
            >
              <button
                type="button"
                onClick={() => setDraft(null)}
                className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-lg border border-[#F5C542]/20 bg-[#0D0B0A] text-[#A89F96]"
              >
                <X className="size-4" />
              </button>
              <h3 className="text-lg font-semibold text-[#FAF6F0]">
                {draft.id ? "Edit Region" : "Add Region"}
              </h3>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label>Code</Label>
                  <Input
                    required
                    value={draft.code}
                    onChange={(e) => setDraft({ ...draft, code: e.target.value })}
                    placeholder="bom"
                    className="bg-[#0A0807] font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Display Name</Label>
                  <Input
                    required
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    placeholder="India (Mumbai)"
                    className="bg-[#0A0807]"
                  />
                </div>
                <div className="space-y-1">
                  <Label>City</Label>
                  <Input
                    required
                    value={draft.city}
                    onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                    className="bg-[#0A0807]"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Country</Label>
                  <Input
                    required
                    value={draft.country}
                    onChange={(e) =>
                      setDraft({ ...draft, country: e.target.value })
                    }
                    className="bg-[#0A0807]"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Latency (ms)</Label>
                  <Input
                    type="number"
                    min={1}
                    required
                    value={draft.latencyMs}
                    onChange={(e) =>
                      setDraft({ ...draft, latencyMs: Number(e.target.value) })
                    }
                    className="bg-[#0A0807] font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Status</Label>
                  <select
                    value={draft.status}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        status: e.target.value as "live" | "coming_soon",
                      })
                    }
                    className="min-h-[40px] w-full rounded-lg border border-[#F5C542]/20 bg-[#0A0807] px-3 text-sm text-[#FAF6F0]"
                  >
                    <option value="live">Live</option>
                    <option value="coming_soon">Coming Soon</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDraft(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isPending}
                  className="bg-flame-solid shadow-flame font-semibold text-[#070606]"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Region"
                  )}
                </Button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
