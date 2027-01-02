"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { BRAND_NAME } from "@/lib/constants";
import { buttonVariants } from "@/components/ui/button";
import { GoldSparkles } from "@/components/shared/gold-sparkles";
import { Reveal } from "@/components/shared/reveal";
import { cn } from "@/lib/utils";

export function CtaBanner() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-[#F5C542]/28 bg-gradient-to-br from-[#1B120D] via-[#120E0B] to-[#0B0807] px-6 py-16 text-center shadow-[0_32px_90px_-32px_rgba(255,77,28,0.45)] sm:px-12 md:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(255,77,28,0.28),transparent_65%),radial-gradient(ellipse_50%_45%_at_50%_100%,rgba(245,197,66,0.16),transparent_65%)]"
          />
          <GoldSparkles density={32} className="opacity-90" />

          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C542]/35 bg-[#F5C542]/10 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[#FFD875]">
              <Sparkles className="size-3" />
              Ready to ship
            </span>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-[#FAF6F0] sm:text-4xl md:text-5xl">
              Launch your first{" "}
              <span className="text-flame-gold">{BRAND_NAME}</span> server in 25
              seconds.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#A89F96] sm:text-base">
              Start with 2GB NVMe RAM at $6/mo or request a custom 64GB dedicated
              node. Our team replies personally within 12 hours — zero card required.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/request"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "bg-flame-solid shadow-flame min-h-[48px] w-full rounded-xl px-7 text-sm font-semibold text-[#070606] transition-transform hover:scale-[1.02] hover:opacity-95 sm:w-auto"
                )}
              >
                Reserve Your Server
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/pricing"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "min-h-[48px] w-full rounded-xl border-[#F5C542]/30 bg-[#13100E]/90 px-7 text-sm font-medium text-[#FAF6F0] hover:border-[#F5C542]/55 hover:bg-[#1B1512] hover:text-[#FFD875] sm:w-auto"
                )}
              >
                Compare all plans
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
