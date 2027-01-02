"use client";

import { useMemo, useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Copy,
  Loader2,
  Mail,
  Search,
  X,
} from "lucide-react";
import { updateServerRequestAction } from "@/actions/admin.actions";
import { BRAND_NAME } from "@/lib/constants";
import type { RequestStatus, ServerRequestRecord } from "@/types/request.types";
import { useToast } from "@/components/shared/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS: RequestStatus[] = [
  "new",
  "contacted",
  "quoted",
  "provisioned",
  "closed",
];

const STATUS_BADGE: Record<RequestStatus, string> = {
  new: "border-[#FF7A18]/45 bg-[#FF5D1A]/18 text-[#FFA366]",
  contacted: "border-[#F5C542]/40 bg-[#F5C542]/12 text-[#FFD875]",
  quoted: "border-sky-400/35 bg-sky-500/12 text-sky-300",
  provisioned: "border-emerald-400/35 bg-emerald-500/12 text-emerald-300",
  closed: "border-white/15 bg-white/5 text-[#A89F96]",
};

function formatSpecs(req: ServerRequestRecord) {
  const ram = req.customRamGb ?? 2;
  const cpu = req.customVcpu ?? 1;
  const nvme = req.customStorageGb ?? 40;
  const storage = nvme >= 1024 ? "1 TB NVMe" : `${nvme} GB NVMe`;
  return req.planName
    ? `${req.planName} (${cpu} vCPU · ${ram} GB · ${storage})`
    : `${cpu} vCPU · ${ram} GB RAM · ${storage}`;
}

export function RequestsManager({
  initialRequests,
}: {
  initialRequests: ServerRequestRecord[];
}) {
  const { toast } = useToast();
  const [requests, setRequests] = useState(initialRequests);
  const [statusFilter, setStatusFilter] = useState<"all" | RequestStatus>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ServerRequestRecord | null>(null);
  const [editStatus, setEditStatus] = useState<RequestStatus>("new");
  const [editNotes, setEditNotes] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return requests.filter((req) => {
      if (statusFilter !== "all" && req.status !== statusFilter) return false;
      if (!q) return true;
      return (
        req.fullName.toLowerCase().includes(q) ||
        req.email.toLowerCase().includes(q) ||
        (req.company ?? "").toLowerCase().includes(q) ||
        req.referenceCode.toLowerCase().includes(q)
      );
    });
  }, [requests, statusFilter, query]);

  const openDetail = (req: ServerRequestRecord) => {
    setSelected(req);
    setEditStatus(req.status);
    setEditNotes(req.internalNotes ?? "");
  };

  const handleSave = () => {
    if (!selected) return;
    startTransition(async () => {
      const res = await updateServerRequestAction({
        id: selected.id,
        status: editStatus,
        internalNotes: editNotes,
      });

      if (!res.ok) {
        toast({
          title: "Update failed",
          description: res.error,
          variant: "error",
        });
        return;
      }

      setRequests((prev) =>
        prev.map((item) =>
          item.id === selected.id
            ? { ...item, status: editStatus, internalNotes: editNotes }
            : item
        )
      );
      setSelected((prev) =>
        prev ? { ...prev, status: editStatus, internalNotes: editNotes } : null
      );
      toast({
        title: `${selected.referenceCode} updated`,
        description: `Status set to ${editStatus}.`,
        variant: "success",
      });
    });
  };

  const buildMailto = (req: ServerRequestRecord) => {
    const subject = encodeURIComponent(
      `Your ${BRAND_NAME} Cloud server request (${req.referenceCode})`
    );
    const body = encodeURIComponent(
      `Hi ${req.fullName},\n\nThanks for requesting a server with ${BRAND_NAME} Cloud! We reviewed your specs:\n\n- Reference: ${req.referenceCode}\n- Specs: ${formatSpecs(req)}\n- Region: ${req.regionLabel}\n- OS: ${req.osName}\n- Billing: ${req.billingCycle}\n- Est. Price: $${req.estimatedPriceUsd.toFixed(2)}/mo\n\nReply to this email and we'll get your server provisioned.\n\nBest,\n${BRAND_NAME} Infrastructure Team`
    );
    return `mailto:${req.email}?subject=${subject}&body=${body}`;
  };

  const copySummary = async (req: ServerRequestRecord) => {
    const text = `[${req.referenceCode}] ${req.fullName} <${req.email}>${req.phone ? ` | ${req.phone}` : ""}${req.company ? ` | ${req.company}` : ""}\nSpecs: ${formatSpecs(req)} | ${req.regionLabel} | ${req.osName} | ${req.billingCycle}\nEst: $${req.estimatedPriceUsd.toFixed(2)}/mo | Status: ${req.status}${req.notes ? `\nNotes: ${req.notes}` : ""}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(req.id);
      toast({ title: "Summary copied", variant: "info" });
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      toast({ title: "Clipboard unavailable", variant: "error" });
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-1.5">
          {(["all", ...STATUS_OPTIONS] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={cn(
                "min-h-[36px] rounded-lg border px-3 text-xs font-medium capitalize transition-colors",
                statusFilter === status
                  ? "border-[#F5C542]/45 bg-[#FF5D1A]/20 text-[#FFD875]"
                  : "border-[#F5C542]/14 bg-[#13100E] text-[#A89F96] hover:text-[#FAF6F0]"
              )}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8E847A]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, ref..."
            className="min-h-[40px] border-[#F5C542]/18 bg-[#0D0B0A] pl-9 text-sm text-[#FAF6F0]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="obsidian-panel overflow-hidden rounded-2xl">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#A89F96]">
            No customer requests match your filters yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#F5C542]/14 bg-[#0D0B0A] font-mono text-xs uppercase tracking-wider text-[#FFD875]">
                  <th className="px-4 py-3.5 font-medium">Ref</th>
                  <th className="px-4 py-3.5 font-medium">Customer</th>
                  <th className="px-4 py-3.5 font-medium">Configuration</th>
                  <th className="px-4 py-3.5 font-medium">Est. Price</th>
                  <th className="px-4 py-3.5 font-medium">Status</th>
                  <th className="px-4 py-3.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5C542]/10">
                {filtered.map((req) => (
                  <tr
                    key={req.id}
                    className="cursor-pointer transition-colors hover:bg-[#191411]"
                    onClick={() => openDetail(req)}
                  >
                    <td className="px-4 py-3.5 font-mono text-xs font-medium text-[#FFD875]">
                      {req.referenceCode}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#FAF6F0]">
                        {req.fullName}
                      </p>
                      <p className="text-xs text-[#A89F96]">{req.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs text-[#FAF6F0]">
                        {formatSpecs(req)}
                      </p>
                      <p className="font-mono text-[11px] text-[#8E847A]">
                        {req.regionLabel} · {req.billingCycle}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-[#FAF6F0]">
                      ${req.estimatedPriceUsd.toFixed(2)}/mo
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[11px] capitalize",
                          STATUS_BADGE[req.status]
                        )}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td
                      className="px-4 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <a
                          href={buildMailto(req)}
                          title="Email customer"
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-[#F5C542]/20 bg-[#0D0B0A] text-[#FFD875] hover:border-[#F5C542]/50"
                        >
                          <Mail className="size-3.5" />
                        </a>
                        <button
                          type="button"
                          title="Copy summary"
                          onClick={() => copySummary(req)}
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-[#F5C542]/20 bg-[#0D0B0A] text-[#D8D0C8] hover:border-[#F5C542]/50"
                        >
                          {copiedId === req.id ? (
                            <Check className="size-3.5 text-[#FFD875]" />
                          ) : (
                            <Copy className="size-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="obsidian-panel relative my-auto w-full max-w-xl rounded-2xl p-6 shadow-gold-glow"
            >
              <button
                type="button"
                aria-label="Close details"
                onClick={() => setSelected(null)}
                className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-lg border border-[#F5C542]/20 bg-[#0D0B0A] text-[#A89F96] hover:text-[#FAF6F0]"
              >
                <X className="size-4" />
              </button>

              <p className="font-mono text-xs text-[#F5C542]">
                {selected.referenceCode}
              </p>
              <h3 className="mt-1 text-xl font-semibold text-[#FAF6F0]">
                {selected.fullName}
              </h3>
              <p className="text-sm text-[#A89F96]">
                {selected.email}
                {selected.phone ? ` · ${selected.phone}` : ""}
                {selected.company ? ` · ${selected.company}` : ""}
              </p>

              <div className="mt-4 space-y-1.5 rounded-xl border border-[#F5C542]/14 bg-[#0A0807] p-4 font-mono text-xs">
                <p className="text-[#FFD875]">{formatSpecs(selected)}</p>
                <p className="text-[#C9C0B7]">
                  {selected.regionLabel} · {selected.osName} ·{" "}
                  {selected.billingCycle}
                </p>
                <p className="text-[#FF9E44]">
                  Estimated: ${selected.estimatedPriceUsd.toFixed(2)}/mo
                </p>
              </div>

              {selected.notes && (
                <div className="mt-4 rounded-xl border border-[#F5C542]/12 bg-[#0D0B0A] p-3.5 text-sm text-[#D8D0C8]">
                  <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-[#8E847A]">
                    Customer Notes
                  </p>
                  <p className="whitespace-pre-wrap">{selected.notes}</p>
                </div>
              )}

              <div className="mt-5 space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="adm-status" className="text-[#E6DDD3]">
                    Status
                  </Label>
                  <select
                    id="adm-status"
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as RequestStatus)
                    }
                    className="min-h-[42px] w-full rounded-xl border border-[#F5C542]/20 bg-[#0A0807] px-3 text-sm capitalize text-[#FAF6F0]"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="adm-notes" className="text-[#E6DDD3]">
                    Internal Team Notes
                  </Label>
                  <textarea
                    id="adm-notes"
                    rows={3}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Quoted $22/mo custom annual discount, awaiting reply..."
                    className="w-full rounded-xl border border-[#F5C542]/20 bg-[#0A0807] p-3 text-sm text-[#FAF6F0] focus:border-[#F5C542]/50 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <Button
                  type="button"
                  disabled={isPending}
                  onClick={handleSave}
                  className="bg-flame-solid shadow-flame min-h-[42px] flex-1 rounded-xl font-semibold text-[#070606]"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
                <a
                  href={buildMailto(selected)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#F5C542]/28 bg-[#13100E] px-4 text-sm font-medium text-[#FFD875] hover:bg-[#1B1512]"
                >
                  <Mail className="size-4" />
                  Email
                </a>
                <button
                  type="button"
                  onClick={() => copySummary(selected)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#F5C542]/22 bg-[#13100E] px-4 text-sm font-medium text-[#FAF6F0] hover:bg-[#1B1512]"
                >
                  <Copy className="size-4" />
                  Copy
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
