"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  HardDrive,
  MapPin,
  MemoryStick,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import {
  BRAND_SLUG,
  DATACENTER_REGIONS,
  OS_IMAGES,
  calculateCustomPrice,
} from "@/lib/constants";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const RAM_STEPS = [2, 4, 8, 12, 16, 24, 32, 48, 64];
const VCPU_STEPS = [1, 2, 4, 6, 8, 12, 16];
const STORAGE_STEPS = [40, 80, 120, 160, 240, 320, 480, 640, 800, 1024];

function formatStorage(gb: number) {
  return gb >= 1024 ? "1 TB" : `${gb} GB`;
}

interface CustomVpsBuilderProps {
  id?: string;
  initialAnnual?: boolean;
  showBillingToggle?: boolean;
}

export function CustomVpsBuilder({
  id = "custom-builder",
  initialAnnual = false,
  showBillingToggle = true,
}: CustomVpsBuilderProps) {
  const [ramIndex, setRamIndex] = useState(1); // 4 GB default
  const [cpuIndex, setCpuIndex] = useState(1); // 2 vCPU default
  const [storageIndex, setStorageIndex] = useState(1); // 80 GB default
  const [regionCode, setRegionCode] = useState(DATACENTER_REGIONS[0].code);
  const [osSlug, setOsSlug] = useState(OS_IMAGES[0].slug);
  const [annual, setAnnual] = useState(initialAnnual);
  const [previewOpen, setPreviewOpen] = useState(false);

  const ramGb = RAM_STEPS[ramIndex];
  const vcpu = VCPU_STEPS[cpuIndex];
  const storageGb = STORAGE_STEPS[storageIndex];

  const selectedRegion =
    DATACENTER_REGIONS.find((r) => r.code === regionCode) ??
    DATACENTER_REGIONS[0];
  const selectedOs = OS_IMAGES.find((o) => o.slug === osSlug) ?? OS_IMAGES[0];
  const price = calculateCustomPrice(ramGb, vcpu, storageGb, annual);
  const includedBandwidthTb = Math.min(24, Math.max(2, Math.round(ramGb / 2) + 1));

  const cliCommand = `${BRAND_SLUG} deploy --ram ${ramGb}gb --cpu ${vcpu} --nvme ${storageGb}gb --region ${regionCode} --os ${osSlug}`;

  const sliderStyle = (index: number, max: number) =>
    ({
      "--slider-progress": `${Math.round((index / max) * 100)}%`,
    }) as React.CSSProperties;

  return (
    <div id={id} className="scroll-mt-24">
      <div className="obsidian-panel relative overflow-hidden rounded-3xl p-5 shadow-[0_32px_80px_-32px_rgba(0,0,0,0.95)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-0 size-80 rounded-full bg-[radial-gradient(circle,rgba(255,77,28,0.18),rgba(245,197,66,0.06)_50%,transparent_75%)] blur-3xl"
        />

        <div className="relative flex flex-col justify-between gap-4 border-b border-[#F5C542]/14 pb-6 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-widest text-[#F5C542]">
              <Sparkles className="size-3.5" />
              Custom Server Builder
            </div>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-[#FAF6F0]">
              Dial in exact RAM, vCPU &amp; NVMe
            </h3>
          </div>

          {showBillingToggle && (
            <div className="inline-flex w-fit items-center rounded-xl border border-[#F5C542]/18 bg-[#0D0B0A] p-1">
              {[
                { key: "monthly", label: "Monthly", value: false },
                { key: "annual", label: "Annual · -20%", value: true },
              ].map((opt) => {
                const active = annual === opt.value;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setAnnual(opt.value)}
                    className={cn(
                      "relative min-h-[38px] rounded-lg px-3.5 text-xs font-medium whitespace-nowrap transition-colors",
                      active ? "text-[#070606]" : "text-[#A89F96] hover:text-[#FAF6F0]"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`${id}-billing-pill`}
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#FF4D1C] via-[#FF7A18] to-[#F5C542]"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="relative mt-7 grid gap-8 lg:grid-cols-12">
          {/* Sliders & Selectors */}
          <div className="space-y-7 lg:col-span-7">
            {/* RAM */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor={`${id}-ram`}
                  className="flex items-center gap-2 text-sm font-medium text-[#FAF6F0]"
                >
                  <MemoryStick className="size-4 text-[#FF7A18]" />
                  Memory (DDR5 RAM)
                </label>
                <span className="rounded-md border border-[#F5C542]/25 bg-[#0D0B0A] px-2.5 py-1 font-mono text-sm font-semibold text-[#FFD875]">
                  {ramGb} GB
                </span>
              </div>
              <input
                id={`${id}-ram`}
                type="range"
                min={0}
                max={RAM_STEPS.length - 1}
                step={1}
                value={ramIndex}
                onChange={(e) => setRamIndex(Number(e.target.value))}
                style={sliderStyle(ramIndex, RAM_STEPS.length - 1)}
                className="veltro-slider mt-1"
              />
              <div className="flex justify-between font-mono text-[11px] text-[#8E847A]">
                <span>2 GB</span>
                <span>16 GB</span>
                <span>32 GB</span>
                <span>64 GB</span>
              </div>
            </div>

            {/* vCPU */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor={`${id}-cpu`}
                  className="flex items-center gap-2 text-sm font-medium text-[#FAF6F0]"
                >
                  <Cpu className="size-4 text-[#FF7A18]" />
                  Compute (AMD EPYC vCPU)
                </label>
                <span className="rounded-md border border-[#F5C542]/25 bg-[#0D0B0A] px-2.5 py-1 font-mono text-sm font-semibold text-[#FFD875]">
                  {vcpu} {vcpu === 1 ? "Core" : "Cores"}
                </span>
              </div>
              <input
                id={`${id}-cpu`}
                type="range"
                min={0}
                max={VCPU_STEPS.length - 1}
                step={1}
                value={cpuIndex}
                onChange={(e) => setCpuIndex(Number(e.target.value))}
                style={sliderStyle(cpuIndex, VCPU_STEPS.length - 1)}
                className="veltro-slider mt-1"
              />
              <div className="flex justify-between font-mono text-[11px] text-[#8E847A]">
                <span>1 vCPU</span>
                <span>4 vCPU</span>
                <span>8 vCPU</span>
                <span>16 vCPU</span>
              </div>
            </div>

            {/* Storage */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor={`${id}-storage`}
                  className="flex items-center gap-2 text-sm font-medium text-[#FAF6F0]"
                >
                  <HardDrive className="size-4 text-[#FF7A18]" />
                  NVMe Gen4 Storage
                </label>
                <span className="rounded-md border border-[#F5C542]/25 bg-[#0D0B0A] px-2.5 py-1 font-mono text-sm font-semibold text-[#FFD875]">
                  {formatStorage(storageGb)}
                </span>
              </div>
              <input
                id={`${id}-storage`}
                type="range"
                min={0}
                max={STORAGE_STEPS.length - 1}
                step={1}
                value={storageIndex}
                onChange={(e) => setStorageIndex(Number(e.target.value))}
                style={sliderStyle(storageIndex, STORAGE_STEPS.length - 1)}
                className="veltro-slider mt-1"
              />
              <div className="flex justify-between font-mono text-[11px] text-[#8E847A]">
                <span>40 GB</span>
                <span>240 GB</span>
                <span>640 GB</span>
                <span>1 TB</span>
              </div>
            </div>

            {/* Region & OS pickers */}
            <div className="grid gap-5 pt-1 sm:grid-cols-2">
              <div>
                <p className="mb-2.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#A89F96]">
                  <MapPin className="size-3.5 text-[#F5C542]" />
                  Region
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {DATACENTER_REGIONS.map((region) => {
                    const active = region.code === regionCode;
                    return (
                      <button
                        key={region.id}
                        type="button"
                        disabled={!region.available}
                        onClick={() => setRegionCode(region.code)}
                        className={cn(
                          "flex min-h-[44px] flex-col items-start justify-center rounded-xl border px-3 py-1.5 text-left transition-all",
                          !region.available && "cursor-not-allowed opacity-45",
                          active
                            ? "border-[#F5C542]/55 bg-gradient-to-br from-[#FF4D1C]/18 to-[#F5C542]/10 text-[#FAF6F0]"
                            : "border-[#F5C542]/12 bg-[#0D0B0A] text-[#A89F96] hover:border-[#F5C542]/30 hover:text-[#FAF6F0]"
                        )}
                      >
                        <span className="text-xs font-medium leading-tight">
                          {region.city}
                        </span>
                        <span className="font-mono text-[10px] text-[#8E847A]">
                          {region.available ? `${region.latencyMs}ms` : "Soon"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#A89F96]">
                  <Terminal className="size-3.5 text-[#F5C542]" />
                  OS Image
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {OS_IMAGES.map((os) => {
                    const active = os.slug === osSlug;
                    return (
                      <button
                        key={os.id}
                        type="button"
                        onClick={() => setOsSlug(os.slug)}
                        className={cn(
                          "flex min-h-[44px] flex-col items-start justify-center rounded-xl border px-3 py-1.5 text-left transition-all",
                          active
                            ? "border-[#F5C542]/55 bg-gradient-to-br from-[#FF4D1C]/18 to-[#F5C542]/10 text-[#FAF6F0]"
                            : "border-[#F5C542]/12 bg-[#0D0B0A] text-[#A89F96] hover:border-[#F5C542]/30 hover:text-[#FAF6F0]"
                        )}
                      >
                        <span className="text-xs font-medium leading-tight">
                          {os.name.split(" ")[0]}
                        </span>
                        <span className="font-mono text-[10px] text-[#8E847A]">
                          {os.version}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Summary Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#F5C542]/24 bg-[#0D0B0A]/95 p-6 shadow-[inset_0_1px_0_rgba(255,216,117,0.12)] lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-widest text-[#A89F96]">
                  Estimated Price
                </span>
                {annual && (
                  <span className="rounded-full border border-[#F5C542]/35 bg-[#F5C542]/12 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#FFD875]">
                    Save ${price.annualSavingsPerYear}/yr
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-baseline gap-1.5">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={`${price.monthly}-${annual}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="text-5xl font-semibold tracking-tight text-flame-gold"
                  >
                    ${price.monthly.toFixed(price.monthly % 1 === 0 ? 0 : 2)}
                  </motion.span>
                </AnimatePresence>
                <span className="text-sm text-[#A89F96]">/mo</span>
              </div>
              <p className="mt-1 font-mono text-xs text-[#8E847A]">
                ${price.hourly.toFixed(3)}/hr billed hourly ·{" "}
                {annual ? "billed annually" : "cancel anytime"}
              </p>

              <div className="mt-6 space-y-2.5 border-y border-[#F5C542]/12 py-5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#A89F96]">Memory</span>
                  <span className="font-mono text-[#FAF6F0]">{ramGb} GB DDR5</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A89F96]">Compute</span>
                  <span className="font-mono text-[#FAF6F0]">
                    {vcpu} vCPU · EPYC
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A89F96]">NVMe Storage</span>
                  <span className="font-mono text-[#FAF6F0]">
                    {formatStorage(storageGb)} Gen4
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A89F96]">Outbound Transfer</span>
                  <span className="font-mono text-[#FAF6F0]">
                    {includedBandwidthTb} TB included
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A89F96]">Location &amp; OS</span>
                  <span className="font-mono text-[#FFD875]">
                    {selectedRegion.city} · {selectedOs.name.split(" ")[0]}
                  </span>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-[#F5C542]/12 bg-[#070606] p-3 font-mono text-[11px] text-[#A89F96] break-all">
                <span className="text-[#FF7A18]">$ </span>
                {cliCommand}
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "bg-flame-solid shadow-flame min-h-[48px] w-full rounded-xl text-sm font-semibold text-[#070606] transition-transform hover:scale-[1.01] hover:opacity-95"
                )}
              >
                Deploy This Configuration
                <ArrowRight className="size-4" />
              </button>
              <p className="text-center text-[11px] text-[#8E847A]">
                Includes free DDoS protection, IPv4 + /64 IPv6, and root access.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {previewOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setPreviewOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="obsidian-panel relative w-full max-w-md rounded-2xl p-6 shadow-gold-glow"
            >
              <button
                type="button"
                aria-label="Close preview modal"
                onClick={() => setPreviewOpen(false)}
                className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-lg border border-[#F5C542]/18 bg-[#0D0B0A] text-[#A89F96] hover:text-[#FAF6F0]"
              >
                <X className="size-4" />
              </button>

              <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF4D1C]/25 to-[#F5C542]/20 text-[#FFD875] ring-1 ring-[#F5C542]/35">
                <CheckCircle2 className="size-5" />
              </div>
              <h4 className="mt-4 text-lg font-semibold text-[#FAF6F0]">
                Configuration Ready
              </h4>
              <p className="mt-1.5 text-sm text-[#A89F96]">
                Frontend preview only — no billing or server provisioning is
                triggered yet.
              </p>

              <div className="mt-4 space-y-1.5 rounded-xl border border-[#F5C542]/14 bg-[#0A0807] p-4 font-mono text-xs">
                <p className="text-[#FFD875]">
                  {ramGb} GB RAM · {vcpu} vCPU · {formatStorage(storageGb)} NVMe
                </p>
                <p className="text-[#D8D0C8]">
                  {selectedRegion.name} · {selectedOs.name}
                </p>
                <p className="text-[#FF9E44]">
                  ${price.monthly.toFixed(price.monthly % 1 === 0 ? 0 : 2)}/mo (
                  {annual ? "annual" : "monthly"})
                </p>
              </div>

              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "min-h-[44px] flex-1 border-[#F5C542]/22 bg-[#13100E] text-[#FAF6F0]"
                  )}
                >
                  Adjust specs
                </button>
                <Link
                  href="/signup"
                  className={cn(
                    buttonVariants(),
                    "bg-flame-solid shadow-flame min-h-[44px] flex-1 font-semibold text-[#070606]"
                  )}
                >
                  Continue
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
