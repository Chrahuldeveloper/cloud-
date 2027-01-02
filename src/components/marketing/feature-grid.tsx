"use client";

import { motion } from "framer-motion";
import {
  Camera,
  Cpu,
  Globe2,
  Receipt,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { OS_IMAGES } from "@/lib/constants";
import type { OsImage } from "@/types/server.types";
import { Reveal } from "@/components/shared/reveal";

const NVME_BARS = [
  { label: "Seq Read", speed: "6,800 MB/s", pct: 95 },
  { label: "Seq Write", speed: "5,200 MB/s", pct: 80 },
  { label: "4K Random", speed: "920K IOPS", pct: 88 },
];

export function FeatureGrid({
  osImages = OS_IMAGES,
}: {
  osImages?: OsImage[];
}) {
  const displayOs = osImages.length > 0 ? osImages : OS_IMAGES;
  return (
    <section className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-24">
      <Reveal className="mb-12 max-w-2xl">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#F5C542]">
          Infrastructure
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#FAF6F0] sm:text-4xl">
          Built like luxury hardware.
          <span className="text-[#A89F96]"> Priced for builders.</span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#A89F96] sm:text-base">
          No noisy oversubscribed hypervisors or surprise bandwidth bills. Every
          node runs modern enterprise silicon with clean networking.
        </p>
      </Reveal>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Card 1: Wide feature — NVMe Gen4 & AMD EPYC */}
        <Reveal className="md:col-span-2">
          <div className="obsidian-panel group relative h-full overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:border-[#F5C542]/38 hover:shadow-[0_20px_50px_-24px_rgba(255,77,28,0.4)] sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-[#FF5D1A]/15 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
            />
            <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
              <div className="max-w-md">
                <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF4D1C]/25 to-[#F5C542]/15 text-[#FFD875] ring-1 ring-[#F5C542]/30">
                  <Cpu className="size-5" />
                </div>
                <h3 className="text-xl font-semibold text-[#FAF6F0]">
                  NVMe Gen4 Storage &amp; AMD EPYC CPUs
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A89F96]">
                  Enterprise EPYC 9004 processors paired with local RAID-10 Gen4
                  NVMe arrays deliver blistering database commits, fast Docker
                  builds, and rock-steady tail latency.
                </p>
              </div>

              <div className="w-full max-w-xs space-y-3 rounded-xl border border-[#F5C542]/14 bg-[#0D0B0A]/80 p-4">
                {NVME_BARS.map((bar) => (
                  <div key={bar.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#A89F96]">{bar.label}</span>
                      <span className="font-mono font-medium text-[#FFD875]">
                        {bar.speed}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/6">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${bar.pct}%` }}
                        viewport={{ once: true, amount: "some" }}
                        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full bg-gradient-to-r from-[#FF4D1C] via-[#FF7A18] to-[#FFD875]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        {/* Card 2: DDoS */}
        <Reveal delay={0.06}>
          <div className="obsidian-panel group relative h-full overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:border-[#F5C542]/38 hover:shadow-[0_20px_50px_-24px_rgba(245,197,66,0.28)]">
            <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#F5C542]/20 to-[#FF4D1C]/15 text-[#FFD875] ring-1 ring-[#F5C542]/30">
              <ShieldCheck className="size-5" />
            </div>
            <h3 className="text-lg font-semibold text-[#FAF6F0]">
              Always-On DDoS Protection
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#A89F96]">
              Automatic L3/L4 edge scrubbing keeps APIs and game servers online
              during volumetric spikes — included free on every instance.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-[#F5C542]/20 bg-[#0D0B0A] px-3 py-1.5 font-mono text-xs text-[#FFD875]">
              <span className="size-1.5 rounded-full bg-[#FFD875] shadow-[0_0_8px_#FFD875]" />
              Edge Filtering Active
            </div>
          </div>
        </Reveal>

        {/* Card 3: Root & SSH + 1-Click OS Images */}
        <Reveal delay={0.08}>
          <div className="obsidian-panel group relative h-full overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:border-[#F5C542]/38 hover:shadow-[0_20px_50px_-24px_rgba(255,77,28,0.35)]">
            <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF4D1C]/25 to-[#F5C542]/15 text-[#FF9E44] ring-1 ring-[#FF7A18]/30">
              <Terminal className="size-5" />
            </div>
            <h3 className="text-lg font-semibold text-[#FAF6F0]">
              Full Root &amp; 1-Click OS Images
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#A89F96]">
              Inject your SSH keys at boot and pick clean minimal templates or
              pre-configured Docker stacks in one click.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {displayOs.map((os) => (
                <span
                  key={os.id}
                  className="rounded-md border border-[#F5C542]/18 bg-[#0D0B0A] px-2.5 py-1 font-mono text-[11px] text-[#E6DDD3]"
                >
                  {os.name.split(" ")[0]}
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Card 4: Global Network */}
        <Reveal delay={0.1}>
          <div className="obsidian-panel group relative h-full overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:border-[#F5C542]/38 hover:shadow-[0_20px_50px_-24px_rgba(255,122,24,0.35)]">
            <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF7A18]/20 to-[#F5C542]/15 text-[#FFD875] ring-1 ring-[#F5C542]/28">
              <Globe2 className="size-5" />
            </div>
            <h3 className="text-lg font-semibold text-[#FAF6F0]">
              Global Low-Latency Network
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#A89F96]">
              Redundant 40 Gbps Tier-1 peering in Mumbai, Singapore, Frankfurt,
              New York, and London — with Tokyo launching soon.
            </p>
            <div className="mt-4 flex items-center gap-2 font-mono text-[11px] text-[#A89F96]">
              <span className="text-[#FFD875]">BLR</span>
              <span className="h-px flex-1 bg-gradient-to-r from-[#FF4D1C]/60 to-[#F5C542]/60" />
              <span className="text-[#FFD875]">SGP</span>
              <span className="h-px flex-1 bg-gradient-to-r from-[#F5C542]/60 to-[#FF7A18]/60" />
              <span className="text-[#FFD875]">FRA</span>
            </div>
          </div>
        </Reveal>

        {/* Card 5: Snapshots & Backups */}
        <Reveal delay={0.12}>
          <div className="obsidian-panel group relative h-full overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:border-[#F5C542]/38 hover:shadow-[0_20px_50px_-24px_rgba(245,197,66,0.28)]">
            <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#F5C542]/20 to-[#FF4D1C]/15 text-[#FFD875] ring-1 ring-[#F5C542]/30">
              <Camera className="size-5" />
            </div>
            <h3 className="text-lg font-semibold text-[#FAF6F0]">
              Instant Snapshots &amp; Backups
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#A89F96]">
              Capture atomic disk snapshots before major deploys or enable
              automated daily off-node encrypted backups with one-click restore.
            </p>
          </div>
        </Reveal>

        {/* Card 6: Wide bottom banner — Predictable Billing */}
        <Reveal delay={0.14} className="md:col-span-2 lg:col-span-3">
          <div className="obsidian-panel group relative flex flex-col justify-between gap-6 overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:border-[#F5C542]/40 sm:flex-row sm:items-center sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(ellipse_at_right,rgba(245,197,66,0.12),transparent_70%)]"
            />
            <div className="relative flex items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF4D1C]/25 to-[#F5C542]/20 text-[#FFD875] ring-1 ring-[#F5C542]/35">
                <Receipt className="size-5" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[#FAF6F0]">
                  Predictable Billing — Zero Hidden Egress
                </h3>
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#A89F96]">
                  Inbound bandwidth is always free, outbound transfer pools are
                  generous (2TB–20TB), and hourly metering is strictly capped at
                  the flat monthly rate. No surprise invoices at month end.
                </p>
              </div>
            </div>
            <div className="relative shrink-0 rounded-xl border border-[#F5C542]/25 bg-[#0D0B0A] px-4 py-3 text-left sm:text-right">
              <p className="font-mono text-xs text-[#A89F96]">Inbound egress</p>
              <p className="text-2xl font-semibold text-[#FFD875]">$0.00</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
