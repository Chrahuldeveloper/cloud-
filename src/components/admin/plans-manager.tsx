"use client";

import { useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  deletePlanAction,
  togglePlanActiveAction,
  upsertPlanAction,
} from "@/actions/admin.actions";
import type { ServerPlan } from "@/types/server.types";
import { useToast } from "@/components/shared/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface DraftPlan {
  id?: string;
  name: string;
  slug: string;
  category: "shared" | "dedicated";
  cpuModel: string;
  vcpu: number;
  ramGb: number;
  storageGb: number;
  bandwidthTb: number;
  portSpeedGbps: number;
  priceMonthlyUsd: number;
  description: string;
  badge: string;
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
}

const EMPTY_PLAN: DraftPlan = {
  name: "",
  slug: "",
  category: "shared",
  cpuModel: "AMD EPYC 9354P",
  vcpu: 2,
  ramGb: 4,
  storageGb: 80,
  bandwidthTb: 4,
  portSpeedGbps: 10,
  priceMonthlyUsd: 12,
  description: "",
  badge: "",
  isPopular: false,
  isActive: true,
  sortOrder: 10,
};

export function PlansManager({
  initialPlans,
}: {
  initialPlans: ServerPlan[];
}) {
  const { toast } = useToast();
  const [plans, setPlans] = useState(initialPlans);
  const [draft, setDraft] = useState<DraftPlan | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const openEdit = (p: ServerPlan) => {
    setDraft({
      id: p.id,
      name: p.name,
      slug: p.slug,
      category: p.category,
      cpuModel: p.cpuModel,
      vcpu: p.vcpu,
      ramGb: p.memoryGb,
      storageGb: p.storageGb,
      bandwidthTb: p.bandwidthTb,
      portSpeedGbps: p.portSpeedGbps,
      priceMonthlyUsd: p.priceMonthlyUsd,
      description: p.description,
      badge: p.badge ?? "",
      isPopular: Boolean(p.highlighted),
      isActive: p.isActive ?? true,
      sortOrder: p.sortOrder ?? 0,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;

    startTransition(async () => {
      const res = await upsertPlanAction(draft);
      if (!res.ok) {
        toast({ title: "Save failed", description: res.error, variant: "error" });
        return;
      }

      toast({ title: res.message ?? "Plan saved", variant: "success" });
      setDraft(null);
      window.location.reload();
    });
  };

  const handleToggle = (plan: ServerPlan) => {
    const nextActive = !(plan.isActive ?? true);
    startTransition(async () => {
      const res = await togglePlanActiveAction(plan.id, nextActive);
      if (!res.ok) {
        toast({ title: "Failed", description: res.error, variant: "error" });
        return;
      }
      setPlans((prev) =>
        prev.map((p) => (p.id === plan.id ? { ...p, isActive: nextActive } : p))
      );
      toast({ title: res.message ?? "Updated", variant: "success" });
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const res = await deletePlanAction(id);
      if (!res.ok) {
        toast({ title: "Delete failed", description: res.error, variant: "error" });
        return;
      }
      setPlans((prev) => prev.filter((p) => p.id !== id));
      setConfirmDeleteId(null);
      toast({ title: "Plan deleted", variant: "success" });
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button
          type="button"
          onClick={() => setDraft({ ...EMPTY_PLAN })}
          className="bg-flame-solid shadow-flame min-h-[42px] rounded-xl px-4 font-semibold text-[#070606]"
        >
          <Plus className="size-4" />
          Add VPS Plan
        </Button>
      </div>

      <div className="obsidian-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#F5C542]/14 bg-[#0D0B0A] font-mono text-xs uppercase tracking-wider text-[#FFD875]">
                <th className="px-4 py-3.5 font-medium">Plan</th>
                <th className="px-4 py-3.5 font-medium">Type</th>
                <th className="px-4 py-3.5 font-medium">Specs</th>
                <th className="px-4 py-3.5 font-medium">Monthly</th>
                <th className="px-4 py-3.5 font-medium">Status</th>
                <th className="px-4 py-3.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5C542]/10">
              {plans.map((plan) => {
                const active = plan.isActive ?? true;
                return (
                  <tr key={plan.id} className="hover:bg-[#191411]">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#FAF6F0]">
                        {plan.name}{" "}
                        {plan.badge && (
                          <span className="ml-1.5 rounded-full border border-[#F5C542]/35 bg-[#F5C542]/12 px-2 py-0.5 font-mono text-[10px] text-[#FFD875]">
                            {plan.badge}
                          </span>
                        )}
                      </p>
                      <p className="font-mono text-[11px] text-[#8E847A]">
                        {plan.slug}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 capitalize text-[#A89F96]">
                      {plan.category}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#FAF6F0]">
                      {plan.vcpu} vCPU · {plan.memoryGb} GB · {plan.storageGb} GB
                      NVMe
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-[#FFD875]">
                      ${plan.priceMonthlyUsd}/mo
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleToggle(plan)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] transition-colors",
                          active
                            ? "border-emerald-400/35 bg-emerald-500/12 text-emerald-300"
                            : "border-white/15 bg-white/5 text-[#A89F96]"
                        )}
                      >
                        {active ? (
                          <Eye className="size-3" />
                        ) : (
                          <EyeOff className="size-3" />
                        )}
                        {active ? "Active" : "Hidden"}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(plan)}
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-[#F5C542]/20 bg-[#0D0B0A] text-[#FFD875] hover:border-[#F5C542]/50"
                        >
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(plan.id)}
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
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
              className="obsidian-panel relative my-auto w-full max-w-xl space-y-4 rounded-2xl p-6 shadow-gold-glow"
            >
              <button
                type="button"
                onClick={() => setDraft(null)}
                className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-lg border border-[#F5C542]/20 bg-[#0D0B0A] text-[#A89F96]"
              >
                <X className="size-4" />
              </button>
              <h3 className="text-lg font-semibold text-[#FAF6F0]">
                {draft.id ? "Edit VPS Plan" : "Add VPS Plan"}
              </h3>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label>Name</Label>
                  <Input
                    required
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    className="bg-[#0A0807]"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Slug</Label>
                  <Input
                    required
                    value={draft.slug}
                    onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                    placeholder="dev-4g"
                    className="bg-[#0A0807] font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label>vCPU</Label>
                  <Input
                    type="number"
                    min={1}
                    required
                    value={draft.vcpu}
                    onChange={(e) =>
                      setDraft({ ...draft, vcpu: Number(e.target.value) })
                    }
                    className="bg-[#0A0807] font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label>RAM (GB)</Label>
                  <Input
                    type="number"
                    min={1}
                    required
                    value={draft.ramGb}
                    onChange={(e) =>
                      setDraft({ ...draft, ramGb: Number(e.target.value) })
                    }
                    className="bg-[#0A0807] font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label>NVMe (GB)</Label>
                  <Input
                    type="number"
                    min={10}
                    required
                    value={draft.storageGb}
                    onChange={(e) =>
                      setDraft({ ...draft, storageGb: Number(e.target.value) })
                    }
                    className="bg-[#0A0807] font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Bandwidth (TB)</Label>
                  <Input
                    type="number"
                    min={1}
                    required
                    value={draft.bandwidthTb}
                    onChange={(e) =>
                      setDraft({ ...draft, bandwidthTb: Number(e.target.value) })
                    }
                    className="bg-[#0A0807] font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Monthly Price ($)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min={1}
                    required
                    value={draft.priceMonthlyUsd}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        priceMonthlyUsd: Number(e.target.value),
                      })
                    }
                    className="bg-[#0A0807] font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Sort Order</Label>
                  <Input
                    type="number"
                    min={0}
                    value={draft.sortOrder}
                    onChange={(e) =>
                      setDraft({ ...draft, sortOrder: Number(e.target.value) })
                    }
                    className="bg-[#0A0807] font-mono"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label>Category</Label>
                  <select
                    value={draft.category}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        category: e.target.value as "shared" | "dedicated",
                      })
                    }
                    className="min-h-[40px] w-full rounded-lg border border-[#F5C542]/20 bg-[#0A0807] px-3 text-sm text-[#FAF6F0]"
                  >
                    <option value="shared">Shared vCPU</option>
                    <option value="dedicated">Dedicated</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>Badge (optional)</Label>
                  <Input
                    value={draft.badge}
                    onChange={(e) =>
                      setDraft({ ...draft, badge: e.target.value })
                    }
                    placeholder="Most Popular"
                    className="bg-[#0A0807]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label>Description</Label>
                <Input
                  value={draft.description}
                  onChange={(e) =>
                    setDraft({ ...draft, description: e.target.value })
                  }
                  className="bg-[#0A0807]"
                />
              </div>

              <div className="flex items-center gap-6 text-sm text-[#FAF6F0]">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={draft.isPopular}
                    onChange={(e) =>
                      setDraft({ ...draft, isPopular: e.target.checked })
                    }
                  />
                  Highlight as popular
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={draft.isActive}
                    onChange={(e) =>
                      setDraft({ ...draft, isActive: e.target.checked })
                    }
                  />
                  Active on public site
                </label>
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
                    "Save Plan"
                  )}
                </Button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete confirmation */}
      <AnimatePresence>
        {confirmDeleteId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setConfirmDeleteId(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="obsidian-panel w-full max-w-sm rounded-2xl p-6 text-center"
            >
              <h4 className="text-lg font-semibold text-[#FAF6F0]">
                Delete this plan?
              </h4>
              <p className="mt-2 text-xs text-[#A89F96]">
                This removes the plan from the public pricing catalog
                immediately.
              </p>
              <div className="mt-5 flex gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setConfirmDeleteId(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(confirmDeleteId)}
                  className="flex-1 bg-rose-600 text-white hover:bg-rose-500"
                >
                  Delete
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
