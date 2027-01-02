"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Sparkles,
} from "lucide-react";
import { submitServerRequestAction } from "@/actions/requests.actions";
import {
  ALL_PLANS,
  ANNUAL_DISCOUNT_MULTIPLIER,
  BRAND_NAME,
  DATACENTER_REGIONS,
  OS_IMAGES,
  calculateCustomPrice,
} from "@/lib/constants";
import type { BillingCycle, RequestPrefill } from "@/types/request.types";
import type { OsImage, ServerPlan, ServerRegion } from "@/types/server.types";
import { useToast } from "@/components/shared/toast";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface RequestServerFormProps {
  prefill?: Partial<RequestPrefill>;
  plans?: ServerPlan[];
  regions?: ServerRegion[];
  osImages?: OsImage[];
  onSuccess?: () => void;
  compact?: boolean;
}

export function RequestServerForm({
  prefill,
  plans = ALL_PLANS,
  regions = DATACENTER_REGIONS,
  osImages = OS_IMAGES,
  onSuccess,
  compact = false,
}: RequestServerFormProps) {
  const { toast } = useToast();
  const safePlans = plans.length > 0 ? plans : ALL_PLANS;
  const safeRegions = regions.length > 0 ? regions : DATACENTER_REGIONS;
  const safeOs = osImages.length > 0 ? osImages : OS_IMAGES;

  const matchedPlan = prefill?.planSlug
    ? safePlans.find((p) => p.slug === prefill.planSlug)
    : undefined;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [mode, setMode] = useState<"preset" | "custom">(
    prefill?.mode ?? (matchedPlan ? "preset" : "custom")
  );
  const [planSlug, setPlanSlug] = useState(
    matchedPlan?.slug ?? safePlans[0]?.slug ?? ""
  );
  const [ramGb, setRamGb] = useState(
    prefill?.ramGb ?? matchedPlan?.memoryGb ?? 4
  );
  const [vcpu, setVcpu] = useState(prefill?.vcpu ?? matchedPlan?.vcpu ?? 2);
  const [storageGb, setStorageGb] = useState(
    prefill?.storageGb ?? matchedPlan?.storageGb ?? 80
  );
  const [regionCode, setRegionCode] = useState(
    prefill?.regionCode ?? safeRegions[0]?.code ?? "bom"
  );
  const [osSlug, setOsSlug] = useState(
    prefill?.osSlug ?? safeOs[0]?.slug ?? "ubuntu-24.04"
  );
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    prefill?.billingCycle ?? "monthly"
  );
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{
    referenceCode: string;
    estimatedMonthlyUsd: number;
    mode: "supabase" | "demo";
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const selectedPlan = safePlans.find((p) => p.slug === planSlug);
  const annual = billingCycle === "annual";
  const estimatedPrice =
    mode === "preset" && selectedPlan
      ? annual
        ? Math.round(
            selectedPlan.priceMonthlyUsd * ANNUAL_DISCOUNT_MULTIPLIER * 100
          ) / 100
        : selectedPlan.priceMonthlyUsd
      : calculateCustomPrice(ramGb, vcpu, storageGb, annual).monthly;

  const handlePlanChange = (slug: string) => {
    setPlanSlug(slug);
    const p = safePlans.find((item) => item.slug === slug);
    if (p) {
      setMode("preset");
      setRamGb(p.memoryGb);
      setVcpu(p.vcpu);
      setStorageGb(p.storageGb);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await submitServerRequestAction({
        fullName,
        email,
        phone: phone || undefined,
        company: company || undefined,
        mode,
        planSlug: mode === "preset" ? planSlug : undefined,
        ramGb: Number(ramGb),
        vcpu: Number(vcpu),
        storageGb: Number(storageGb),
        regionCode,
        osSlug,
        billingCycle,
        notes: notes || undefined,
        website,
      });

      if (!res.ok) {
        setError(res.error ?? "Please double-check your details.");
        toast({
          title: "Could not submit request",
          description: res.error,
          variant: "error",
        });
        return;
      }

      const refCode = res.referenceCode ?? "VLT-NEW";
      setSubmitted({
        referenceCode: refCode,
        estimatedMonthlyUsd: res.estimatedMonthlyUsd ?? estimatedPrice,
        mode: res.mode ?? "demo",
      });
      toast({
        title: `Request ${refCode} received`,
        description: "We will email you within 12 hours.",
        variant: "success",
      });
      onSuccess?.();
    });
  };

  if (submitted) {
    return (
      <div className="space-y-5 py-2 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF4D1C]/25 to-[#F5C542]/20 text-[#FFD875] ring-1 ring-[#F5C542]/45 shadow-[0_0_28px_-6px_rgba(245,197,66,0.5)]">
          <CheckCircle2 className="size-7" />
        </div>
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C542]/35 bg-[#F5C542]/10 px-3 py-0.5 font-mono text-xs font-semibold text-[#FFD875]">
            Reference ID: {submitted.referenceCode}
          </span>
          <h3 className="mt-4 text-2xl font-semibold tracking-tight text-[#FAF6F0]">
            Request received!
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#A89F96]">
            Our {BRAND_NAME} infrastructure team will review your setup and
            email you within <strong className="text-[#FFD875]">12 hours</strong>.
          </p>
        </div>

        <div className="mx-auto max-w-sm space-y-1.5 rounded-xl border border-[#F5C542]/16 bg-[#0A0807] p-4 font-mono text-xs text-left">
          <div className="flex justify-between">
            <span className="text-[#8E847A]">Configuration</span>
            <span className="text-[#FAF6F0]">
              {vcpu} vCPU · {ramGb} GB ·{" "}
              {storageGb >= 1024 ? "1 TB" : `${storageGb} GB`}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8E847A]">Est. Monthly</span>
            <span className="text-[#FFD875]">
              ${submitted.estimatedMonthlyUsd.toFixed(2)}/mo ({billingCycle})
            </span>
          </div>
          {submitted.mode === "demo" && (
            <p className="border-t border-[#F5C542]/10 pt-2 text-[11px] text-[#FF9E44]">
              Preview mode: connect Supabase keys in .env.local to store leads live.
            </p>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <Link
            href="/pricing"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "min-h-[42px] rounded-xl border-[#F5C542]/28 bg-[#13100E] px-4 text-[#FAF6F0]"
            )}
          >
            Explore Plans
          </Link>
          <Link
            href="/"
            className={cn(
              buttonVariants(),
              "bg-flame-solid shadow-flame min-h-[42px] rounded-xl px-5 font-semibold text-[#070606]"
            )}
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Honeypot field — hidden from real visitors */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="sr-only"
        aria-hidden="true"
      />

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Contact fields */}
      <div className={cn("grid gap-4", compact ? "sm:grid-cols-2" : "md:grid-cols-2")}>
        <div className="space-y-1.5">
          <Label htmlFor="req-name" className="text-[#E6DDD3]">
            Full Name *
          </Label>
          <Input
            id="req-name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Alex Rivera"
            className="min-h-[44px] border-[#F5C542]/20 bg-[#0A0807] text-[#FAF6F0]"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="req-email" className="text-[#E6DDD3]">
            Email Address *
          </Label>
          <Input
            id="req-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="min-h-[44px] border-[#F5C542]/20 bg-[#0A0807] text-[#FAF6F0]"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="req-phone" className="text-[#E6DDD3]">
            Phone / WhatsApp{" "}
            <span className="text-xs text-[#8E847A]">(optional)</span>
          </Label>
          <Input
            id="req-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="min-h-[44px] border-[#F5C542]/20 bg-[#0A0807] text-[#FAF6F0]"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="req-company" className="text-[#E6DDD3]">
            Company / Project{" "}
            <span className="text-xs text-[#8E847A]">(optional)</span>
          </Label>
          <Input
            id="req-company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Acme API"
            className="min-h-[44px] border-[#F5C542]/20 bg-[#0A0807] text-[#FAF6F0]"
          />
        </div>
      </div>

      {/* Specs section */}
      <div className="space-y-4 rounded-2xl border border-[#F5C542]/16 bg-[#0B0908]/90 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#F5C542]">
            <Sparkles className="size-3.5" />
            Server Configuration
          </span>
          <div className="inline-flex rounded-lg border border-[#F5C542]/18 bg-[#13100E] p-0.5 text-xs">
            {(["preset", "custom"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn(
                  "rounded-md px-3 py-1 font-medium capitalize transition-colors",
                  mode === m
                    ? "bg-[#FF5D1A]/25 text-[#FFD875]"
                    : "text-[#A89F96] hover:text-[#FAF6F0]"
                )}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {mode === "preset" ? (
          <div className="space-y-1.5">
            <Label htmlFor="req-plan" className="text-xs text-[#A89F96]">
              Preset Plan
            </Label>
            <select
              id="req-plan"
              value={planSlug}
              onChange={(e) => handlePlanChange(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#F5C542]/20 bg-[#070606] px-3 text-sm text-[#FAF6F0] focus:border-[#F5C542]/50 focus:outline-none"
            >
              {safePlans.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.name} — {p.vcpu} vCPU · {p.memoryGb} GB RAM ·{" "}
                  {p.storageGb >= 1024 ? "1 TB" : `${p.storageGb} GB`} NVMe ($
                  {p.priceMonthlyUsd}/mo)
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label htmlFor="req-ram" className="text-xs text-[#A89F96]">
                RAM (GB)
              </Label>
              <Input
                id="req-ram"
                type="number"
                min={2}
                max={64}
                value={ramGb}
                onChange={(e) => setRamGb(Math.max(2, Math.min(64, Number(e.target.value) || 2)))}
                className="min-h-[42px] border-[#F5C542]/20 bg-[#070606] font-mono text-[#FAF6F0]"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="req-vcpu" className="text-xs text-[#A89F96]">
                vCPU
              </Label>
              <Input
                id="req-vcpu"
                type="number"
                min={1}
                max={16}
                value={vcpu}
                onChange={(e) => setVcpu(Math.max(1, Math.min(16, Number(e.target.value) || 1)))}
                className="min-h-[42px] border-[#F5C542]/20 bg-[#070606] font-mono text-[#FAF6F0]"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="req-nvme" className="text-xs text-[#A89F96]">
                NVMe (GB)
              </Label>
              <Input
                id="req-nvme"
                type="number"
                min={40}
                max={1024}
                value={storageGb}
                onChange={(e) =>
                  setStorageGb(
                    Math.max(40, Math.min(1024, Number(e.target.value) || 40))
                  )
                }
                className="min-h-[42px] border-[#F5C542]/20 bg-[#070606] font-mono text-[#FAF6F0]"
              />
            </div>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <Label htmlFor="req-region" className="text-xs text-[#A89F96]">
              Region
            </Label>
            <select
              id="req-region"
              value={regionCode}
              onChange={(e) => setRegionCode(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-[#F5C542]/20 bg-[#070606] px-2.5 text-xs text-[#FAF6F0]"
            >
              {safeRegions.map((r) => (
                <option key={r.id} value={r.code}>
                  {r.city} ({r.code}){r.available ? "" : " · Soon"}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="req-os" className="text-xs text-[#A89F96]">
              OS Image
            </Label>
            <select
              id="req-os"
              value={osSlug}
              onChange={(e) => setOsSlug(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-[#F5C542]/20 bg-[#070606] px-2.5 text-xs text-[#FAF6F0]"
            >
              {safeOs.map((o) => (
                <option key={o.id} value={o.slug}>
                  {o.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="req-billing" className="text-xs text-[#A89F96]">
              Billing Cycle
            </Label>
            <select
              id="req-billing"
              value={billingCycle}
              onChange={(e) =>
                setBillingCycle(e.target.value === "annual" ? "annual" : "monthly")
              }
              className="min-h-[42px] w-full rounded-xl border border-[#F5C542]/20 bg-[#070606] px-2.5 text-xs text-[#FAF6F0]"
            >
              <option value="monthly">Monthly</option>
              <option value="annual">Annual (-20%)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Use case notes */}
      <div className="space-y-1.5">
        <Label htmlFor="req-notes" className="text-[#E6DDD3]">
          Use Case / Notes{" "}
          <span className="text-xs text-[#8E847A]">(optional)</span>
        </Label>
        <textarea
          id="req-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Hosting Node.js API + Postgres, expecting ~10k daily users..."
          className="w-full rounded-xl border border-[#F5C542]/20 bg-[#0A0807] p-3 text-sm text-[#FAF6F0] placeholder:text-[#6E655D] focus:border-[#F5C542]/50 focus:outline-none"
        />
      </div>

      {/* Estimate bar & Submit */}
      <div className="flex flex-col items-stretch justify-between gap-4 rounded-xl border border-[#F5C542]/22 bg-[#110D0B] p-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[#A89F96]">
            Estimated Monthly
          </p>
          <p className="text-2xl font-semibold text-flame-gold">
            ${estimatedPrice.toFixed(estimatedPrice % 1 === 0 ? 0 : 2)}
            <span className="text-xs font-normal text-[#A89F96]">/mo</span>
          </p>
          <p className="flex items-center gap-1 text-[11px] text-[#8E847A]">
            <Clock className="size-3 text-[#F5C542]" />
            Verified server-side · No charge today
          </p>
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="bg-flame-solid shadow-flame min-h-[48px] rounded-xl px-6 text-sm font-semibold text-[#070606] hover:opacity-95"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              Reserve Your Server
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
