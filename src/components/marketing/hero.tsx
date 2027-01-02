"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  CheckCircle2,
  Cpu,
  HardDrive,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  ArrowRight,
} from "lucide-react";
import { BRAND_SLUG } from "@/lib/constants";
import { buttonVariants } from "@/components/ui/button";
import { GoldSparkles } from "@/components/shared/gold-sparkles";
import { cn } from "@/lib/utils";

const TERMINAL_STEPS = [
  {
    delay: 0,
    kind: "cmd" as const,
    text: `$ ${BRAND_SLUG} deploy --ram 2gb --cpu 1 --region blr`,
  },
  {
    delay: 900,
    kind: "info" as const,
    text: "Allocating AMD EPYC 9354P host in Mumbai (blr1)...",
  },
  {
    delay: 1800,
    kind: "info" as const,
    text: "Attaching 40GB Gen4 NVMe RAID-10 volume...",
  },
  {
    delay: 2700,
    kind: "info" as const,
    text: "Injecting SSH keys & enabling L3/L4 DDoS shield...",
  },
  {
    delay: 3600,
    kind: "ok" as const,
    text: "IPv4 assigned: 149.28.114.88  ·  Ubuntu 24.04 LTS",
  },
  {
    delay: 4400,
    kind: "done" as const,
    text: "Instance online in 24s — ready for ssh root@149.28.114.88",
  },
];

function LiveDeployPreview() {
  const [visibleCount, setVisibleCount] = useState(1);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timers: number[] = [];

    if (motionQuery.matches) {
      const id = window.setTimeout(() => {
        setVisibleCount(TERMINAL_STEPS.length);
      }, 0);
      return () => window.clearTimeout(id);
    }

    const runSequence = () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers = [
        window.setTimeout(() => setVisibleCount(1), 0),
        ...TERMINAL_STEPS.slice(1).map((step, index) =>
          window.setTimeout(() => {
            setVisibleCount(index + 2);
          }, step.delay)
        ),
        window.setTimeout(() => {
          runSequence();
        }, 7600),
      ];
    };

    runSequence();

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const isComplete = visibleCount >= TERMINAL_STEPS.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 28, rotateX: 6 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-xl"
    >
      {/* Backlit orange-gold halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 -z-10 rounded-[28px] bg-[radial-gradient(ellipse_at_center,rgba(255,77,28,0.28),rgba(245,197,66,0.12)_45%,transparent_72%)] blur-2xl"
      />

      <div className="obsidian-panel overflow-hidden rounded-2xl shadow-[0_32px_80px_-24px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,190,92,0.18)]">
        {/* Terminal chrome */}
        <div className="flex items-center justify-between border-b border-[#F5C542]/14 bg-[#0D0B0A]/90 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-[#FF4D1C] shadow-[0_0_8px_#FF4D1C]" />
            <span className="size-2.5 rounded-full bg-[#FF9A18] shadow-[0_0_8px_#FF9A18]" />
            <span className="size-2.5 rounded-full bg-[#F5C542] shadow-[0_0_8px_#F5C542]" />
            <span className="ml-2 flex items-center gap-1.5 font-mono text-xs text-[#A89F96]">
              <Terminal className="size-3.5 text-[#F5C542]" />
              {BRAND_SLUG}-cli · blr1
            </span>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium transition-colors",
              isComplete
                ? "border-[#F5C542]/45 bg-[#F5C542]/12 text-[#FFD875]"
                : "border-[#FF7A18]/35 bg-[#FF5D1A]/12 text-[#FFA366]"
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                isComplete
                  ? "bg-[#FFD875] shadow-[0_0_8px_#FFD875]"
                  : "animate-pulse bg-[#FF7A18]"
              )}
            />
            {isComplete ? "ONLINE · 24s" : "DEPLOYING"}
          </span>
        </div>

        {/* Terminal output */}
        <div className="min-h-[218px] space-y-2.5 bg-[#0A0807] p-4 font-mono text-xs leading-relaxed sm:p-5 sm:text-[13px]">
          {TERMINAL_STEPS.slice(0, visibleCount).map((step, i) => (
            <motion.div
              key={`${step.text}-${i}`}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
              className={cn(
                "flex items-start gap-2 break-words",
                step.kind === "cmd" && "font-semibold text-[#FAF6F0]",
                step.kind === "info" && "text-[#A89F96]",
                step.kind === "ok" && "text-[#FF9E44]",
                step.kind === "done" && "text-[#FFD875]"
              )}
            >
              {step.kind === "done" && (
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-[#FFD875]" />
              )}
              <span className="min-w-0 break-all sm:break-words">{step.text}</span>
            </motion.div>
          ))}
          {!isComplete && (
            <span className="inline-block h-4 w-2 animate-pulse rounded-[2px] bg-[#FF7A18]" />
          )}
        </div>

        {/* Instance quick-spec footer */}
        <div className="grid grid-cols-3 divide-x divide-[#F5C542]/12 border-t border-[#F5C542]/14 bg-[#110E0C] px-2 py-3 text-center">
          <div className="flex flex-col items-center gap-0.5 px-2">
            <Cpu className="size-3.5 text-[#FF7A18]" />
            <span className="font-mono text-[11px] font-medium text-[#FAF6F0]">
              EPYC 1 vCPU
            </span>
            <span className="text-[10px] text-[#8E847A]">2 GB DDR5</span>
          </div>
          <div className="flex flex-col items-center gap-0.5 px-2">
            <HardDrive className="size-3.5 text-[#F5C542]" />
            <span className="font-mono text-[11px] font-medium text-[#FAF6F0]">
              40 GB NVMe
            </span>
            <span className="text-[10px] text-[#8E847A]">Gen4 RAID-10</span>
          </div>
          <div className="flex flex-col items-center gap-0.5 px-2">
            <ShieldCheck className="size-3.5 text-[#FFD875]" />
            <span className="font-mono text-[11px] font-medium text-[#FAF6F0]">
              DDoS Shield
            </span>
            <span className="text-[10px] text-[#8E847A]">Always-on free</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const textY = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const cardY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const cardScale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);
  const sectionOpacity = useTransform(scrollYProgress, [0, 0.92], [1, 0.4]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-[#F5C542]/12 bg-[#070606]"
    >
      {/* Ambient spotlights & gold sparkle particles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_20%_10%,rgba(255,77,28,0.22),transparent_62%),radial-gradient(ellipse_55%_45%_at_82%_30%,rgba(245,197,66,0.12),transparent_58%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,190,92,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,190,92,0.03)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_80%_65%_at_50%_30%,black,transparent_80%)]"
      />
      <GoldSparkles density={44} className="opacity-85" />

      <motion.div
        style={{ opacity: sectionOpacity }}
        className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pt-16 pb-20 sm:px-6 md:pt-24 md:pb-28 lg:grid-cols-12 lg:gap-10"
      >
        <motion.div style={{ y: textY }} className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#F5C542]/30 bg-[#140F0C]/90 px-3.5 py-1.5 text-xs font-medium text-[#FFD875] shadow-[0_0_24px_-8px_rgba(245,197,66,0.45)]"
          >
            <Sparkles className="size-3.5 text-[#F5C542]" />
            <span>Early Access · Response within 12 hours</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="text-4xl font-semibold tracking-tight text-[#FAF6F0] leading-[1.06] sm:text-5xl md:text-6xl"
          >
            Raw Speed.
            <br />
            <span className="text-flame-gold">Pure Control.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-xl text-base leading-relaxed text-[#A89F96] sm:text-lg"
          >
            Launch isolated NVMe SSD virtual private servers starting at 2GB
            RAM in under 25 seconds. Full root access, free DDoS protection, and
            transparent pricing with zero egress surprises.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Link
              href="/request?plan=starter-2g"
              className={cn(
                buttonVariants({ size: "lg" }),
                "bg-flame-solid shadow-flame min-h-[48px] rounded-xl px-6 text-sm font-semibold text-[#070606] transition-transform hover:scale-[1.02] hover:opacity-95"
              )}
            >
              Request Early Access
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="#custom-builder"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "min-h-[48px] rounded-xl border-[#F5C542]/28 bg-[#13100E]/90 px-6 text-sm font-medium text-[#FAF6F0] transition-colors hover:border-[#F5C542]/55 hover:bg-[#1B1512] hover:text-[#FFD875]"
              )}
            >
              <SlidersHorizontal className="size-4 text-[#F5C542]" />
              Get Custom Quote
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.36 }}
            className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#A89F96]"
          >
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-[#F5C542]" />
              Full root &amp; SSH keys
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-[#F5C542]" />
              Hourly billing cap
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-[#F5C542]" />
              6 global regions
            </span>
          </motion.div>
        </motion.div>

        <motion.div
          style={{ y: cardY, scale: cardScale }}
          className="lg:col-span-6"
        >
          <LiveDeployPreview />
        </motion.div>
      </motion.div>
    </section>
  );
}
