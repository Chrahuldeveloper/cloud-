import { Suspense } from "react";
import type { Metadata } from "next";
import { Clock, ShieldCheck, Sparkles } from "lucide-react";
import { RequestServerForm } from "@/components/marketing/request-server-form";
import { GoldSparkles } from "@/components/shared/gold-sparkles";
import { Reveal } from "@/components/shared/reveal";
import { getCatalogData } from "@/lib/catalog";
import { BRAND_NAME } from "@/lib/constants";
import type { RequestPrefill } from "@/types/request.types";

export const metadata: Metadata = {
  title: "Request Server",
  description: `Reserve your ${BRAND_NAME} NVMe VPS or request a custom infrastructure quote. Personal response within 12 hours.`,
};

function toInt(val: string | undefined, min: number, max: number) {
  if (!val) return undefined;
  const n = Number(val);
  if (!Number.isFinite(n)) return undefined;
  return Math.max(min, Math.min(max, Math.round(n)));
}

async function RequestPageContent({
  searchParams,
}: {
  searchParams: Promise<{
    plan?: string;
    ram?: string;
    cpu?: string;
    nvme?: string;
    region?: string;
    os?: string;
    billing?: string;
  }>;
}) {
  const [params, { plans, regions, osImages }] = await Promise.all([
    searchParams,
    getCatalogData(),
  ]);

  const prefill: Partial<RequestPrefill> = {
    mode: params.plan ? "preset" : "custom",
    planSlug: params.plan,
    ramGb: toInt(params.ram, 2, 64),
    vcpu: toInt(params.cpu, 1, 16),
    storageGb: toInt(params.nvme, 40, 1024),
    regionCode: params.region,
    osSlug: params.os,
    billingCycle: params.billing === "annual" ? "annual" : "monthly",
  };

  return (
    <RequestServerForm
      prefill={prefill}
      plans={plans}
      regions={regions}
      osImages={osImages}
    />
  );
}

export default function RequestPage({
  searchParams,
}: {
  searchParams: Promise<{
    plan?: string;
    ram?: string;
    cpu?: string;
    nvme?: string;
    region?: string;
    os?: string;
    billing?: string;
  }>;
}) {
  return (
    <section className="relative overflow-hidden py-14 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(255,77,28,0.16),transparent_65%)]"
      />
      <GoldSparkles density={28} className="opacity-70" />

      <div className="relative mx-auto max-w-3xl px-4 sm:px-6">
        <Reveal className="mb-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C542]/35 bg-[#F5C542]/10 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[#FFD875]">
            <Sparkles className="size-3" />
            Early Access Launch
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#FAF6F0] sm:text-5xl">
            Reserve your <span className="text-flame-gold">{BRAND_NAME}</span>{" "}
            server
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#A89F96] sm:text-base">
            Tell us what you are building and confirm your specs. Our engineers
            respond personally within 12 hours with your quote and launch access.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-xs text-[#C9C0B7]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5 text-[#F5C542]" />
              12-hour response SLA
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-[#F5C542]" />
              No payment required today
            </span>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="obsidian-panel rounded-3xl p-5 shadow-[0_32px_90px_-32px_rgba(0,0,0,0.95)] sm:p-8">
            <Suspense
              fallback={
                <div className="h-[460px] animate-pulse rounded-2xl bg-white/5" />
              }
            >
              <RequestPageContent searchParams={searchParams} />
            </Suspense>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
