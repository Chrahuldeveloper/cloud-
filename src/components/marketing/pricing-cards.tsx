"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import {
  ANNUAL_DISCOUNT_MULTIPLIER,
  DEDICATED_PLANS,
  VPS_PLANS,
} from "@/lib/constants";
import type { OsImage, ServerPlan, ServerRegion } from "@/types/server.types";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CustomVpsBuilder } from "./custom-vps-builder";
import { RequestServerModal } from "./request-server-modal";

type ServerTab = "shared" | "dedicated" | "custom";

interface PricingCardsProps {
  defaultTab?: ServerTab;
  showTabs?: boolean;
  instanceId?: string;
  plans?: ServerPlan[];
  regions?: ServerRegion[];
  osImages?: OsImage[];
}

function PlanCard({
  plan,
  annual,
  index,
  onRequest,
}: {
  plan: ServerPlan;
  annual: boolean;
  index: number;
  onRequest: (plan: ServerPlan) => void;
}) {
  const displayPrice = annual
    ? Math.round(plan.priceMonthlyUsd * ANNUAL_DISCOUNT_MULTIPLIER * 100) / 100
    : plan.priceMonthlyUsd;
  const displayHourly = annual
    ? plan.priceHourlyUsd * ANNUAL_DISCOUNT_MULTIPLIER
    : plan.priceHourlyUsd;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.48,
        delay: index * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -6 }}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 transition-all duration-300",
        plan.highlighted
          ? "bg-gradient-to-b from-[#1D1511] via-[#14100E] to-[#100D0B] border border-[#F5C542]/45 shadow-[0_24px_60px_-24px_rgba(255,77,28,0.45),0_0_24px_-12px_rgba(245,197,66,0.45)]"
          : "obsidian-panel hover:border-[#F5C542]/38 hover:shadow-[0_20px_50px_-24px_rgba(255,93,26,0.3)]"
      )}
    >
      {plan.highlighted && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 h-32 w-4/5 -translate-x-1/2 rounded-full bg-[#FF6A1A]/25 blur-3xl"
        />
      )}

      <div className="relative flex items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-[#FAF6F0]">{plan.name}</h3>
          <p className="mt-1 font-mono text-[11px] text-[#8E847A]">
            {plan.cpuModel}
          </p>
        </div>
        {plan.badge && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[#F5C542]/50 bg-[#F5C542]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFD875] shadow-[0_0_16px_-4px_rgba(245,197,66,0.65)]">
            <Sparkles className="size-3" />
            {plan.badge}
          </span>
        )}
      </div>

      <p className="relative mt-3 text-sm leading-relaxed text-[#A89F96]">
        {plan.description}
      </p>

      <div className="relative mt-5 flex items-baseline gap-1">
        <span
          className={cn(
            "text-4xl font-semibold tracking-tight",
            plan.highlighted ? "text-flame-gold" : "text-[#FAF6F0]"
          )}
        >
          ${displayPrice % 1 === 0 ? displayPrice : displayPrice.toFixed(2)}
        </span>
        <span className="text-sm text-[#A89F96]">/mo</span>
        {annual && (
          <span className="ml-2 text-xs text-[#8E847A] line-through">
            ${plan.priceMonthlyUsd}
          </span>
        )}
      </div>
      <p className="relative mt-1 font-mono text-[11px] text-[#8E847A]">
        ${displayHourly.toFixed(3)}/hr ·{" "}
        {annual ? "billed annually" : "monthly cap"}
      </p>

      <div className="relative my-5 grid grid-cols-2 gap-2 rounded-xl border border-[#F5C542]/12 bg-[#0B0908] p-3 font-mono text-xs">
        <div>
          <span className="block text-[10px] text-[#8E847A]">vCPU</span>
          <span className="font-semibold text-[#FAF6F0]">
            {plan.vcpu} Core{plan.vcpu > 1 ? "s" : ""}
          </span>
        </div>
        <div>
          <span className="block text-[10px] text-[#8E847A]">RAM</span>
          <span className="font-semibold text-[#FFD875]">
            {plan.memoryGb} GB
          </span>
        </div>
        <div>
          <span className="block text-[10px] text-[#8E847A]">NVMe</span>
          <span className="font-semibold text-[#FAF6F0]">
            {plan.storageGb >= 1024 ? "1 TB" : `${plan.storageGb} GB`}
          </span>
        </div>
        <div>
          <span className="block text-[10px] text-[#8E847A]">Transfer</span>
          <span className="font-semibold text-[#FAF6F0]">
            {plan.bandwidthTb} TB
          </span>
        </div>
      </div>

      <ul className="relative mb-6 flex-1 space-y-2.5 text-sm text-[#C9C0B7]">
        {plan.features.map((feat) => (
          <li key={feat} className="flex items-start gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-[#F5C542]" />
            <span>{feat}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => onRequest(plan)}
        className={cn(
          buttonVariants({
            variant: plan.highlighted ? "default" : "outline",
          }),
          "relative min-h-[44px] w-full rounded-xl font-semibold transition-all",
          plan.highlighted
            ? "bg-flame-solid shadow-flame text-[#070606] hover:opacity-95"
            : "border-[#F5C542]/24 bg-[#0D0B0A] text-[#FAF6F0] hover:border-[#F5C542]/55 hover:bg-[#1A1411] hover:text-[#FFD875]"
        )}
      >
        Request {plan.name}
        <ArrowRight className="size-4" />
      </button>
    </motion.div>
  );
}

export function PricingCards({
  defaultTab = "shared",
  showTabs = true,
  instanceId = "pricing",
  plans,
  regions,
  osImages,
}: PricingCardsProps) {
  const [serverTab, setServerTab] = useState<ServerTab>(defaultTab);
  const [annual, setAnnual] = useState(false);
  const [requestedPlan, setRequestedPlan] = useState<ServerPlan | null>(null);

  const sharedPlans =
    plans && plans.some((p) => p.category === "shared")
      ? plans.filter((p) => p.category === "shared")
      : VPS_PLANS;
  const dedicatedPlans =
    plans && plans.some((p) => p.category === "dedicated")
      ? plans.filter((p) => p.category === "dedicated")
      : DEDICATED_PLANS;

  const activePlans =
    serverTab === "dedicated" ? dedicatedPlans : sharedPlans;

  return (
    <div className="space-y-8">
      {showTabs && (
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="inline-flex w-full overflow-x-auto rounded-xl border border-[#F5C542]/18 bg-[#0D0B0A] p-1 sm:w-auto">
            {(
              [
                { id: "shared", label: "Shared vCPU" },
                { id: "dedicated", label: "Dedicated" },
                { id: "custom", label: "Custom" },
              ] as const
            ).map((tab) => {
              const active = serverTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setServerTab(tab.id)}
                  className={cn(
                    "relative min-h-[40px] flex-1 rounded-lg px-4 text-sm font-medium whitespace-nowrap transition-colors sm:flex-none",
                    active
                      ? "text-[#070606]"
                      : "text-[#A89F96] hover:text-[#FAF6F0]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`${instanceId}-server-type`}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#FF4D1C] via-[#FF7A18] to-[#F5C542]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center rounded-xl border border-[#F5C542]/18 bg-[#0D0B0A] p-1">
            {[
              { id: "monthly", label: "Monthly", value: false },
              { id: "annual", label: "Annual (-20%)", value: true },
            ].map((opt) => {
              const active = annual === opt.value;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAnnual(opt.value)}
                  className={cn(
                    "relative min-h-[40px] rounded-lg px-4 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm",
                    active
                      ? "text-[#FFD875]"
                      : "text-[#A89F96] hover:text-[#FAF6F0]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`${instanceId}-billing-cycle`}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-lg border border-[#F5C542]/35 bg-[#FF5D1A]/18"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {serverTab === "custom" ? (
          <motion.div
            key="custom"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            <CustomVpsBuilder
              id={`${instanceId}-custom-tab`}
              initialAnnual={annual}
              showBillingToggle={false}
              plans={plans}
              regions={regions}
              osImages={osImages}
            />
          </motion.div>
        ) : (
          <motion.div
            key={serverTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {activePlans.map((plan, index) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                annual={annual}
                index={index}
                onRequest={setRequestedPlan}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <RequestServerModal
        open={Boolean(requestedPlan)}
        onClose={() => setRequestedPlan(null)}
        plans={plans}
        regions={regions}
        osImages={osImages}
        prefill={
          requestedPlan
            ? {
                mode: "preset",
                planSlug: requestedPlan.slug,
                planName: requestedPlan.name,
                ramGb: requestedPlan.memoryGb,
                vcpu: requestedPlan.vcpu,
                storageGb: requestedPlan.storageGb,
                billingCycle: annual ? "annual" : "monthly",
              }
            : undefined
        }
      />
    </div>
  );
}
