"use client";

import { PLATFORM_METRICS } from "@/lib/constants";
import { AnimatedCounter } from "@/components/shared/animated-counter";
import { Reveal } from "@/components/shared/reveal";

export function MetricsStrip() {
  return (
    <section className="relative border-b border-[#F5C542]/12 bg-[#0B0908]/90">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:divide-x lg:divide-[#F5C542]/12">
          {PLATFORM_METRICS.map((metric, idx) => (
            <Reveal
              key={metric.label}
              delay={idx * 0.06}
              y={14}
              className="flex flex-col items-start lg:px-6 first:lg:pl-0"
            >
              <span className="text-3xl font-semibold tracking-tight text-flame-gold sm:text-4xl">
                <AnimatedCounter
                  value={metric.value}
                  decimals={metric.decimals}
                  prefix={metric.prefix}
                  suffix={metric.suffix}
                />
              </span>
              <span className="mt-1.5 text-sm font-medium text-[#FAF6F0]">
                {metric.label}
              </span>
              <span className="mt-0.5 font-mono text-[11px] text-[#8E847A]">
                {metric.detail}
              </span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
