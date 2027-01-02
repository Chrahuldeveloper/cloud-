import type { Metadata } from "next";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { MetricsStrip } from "@/components/marketing/metrics-strip";
import { RegionMap } from "@/components/marketing/region-map";
import { Reveal } from "@/components/shared/reveal";
import { getCatalogData } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Locations",
  description:
    "Global Tier III & Tier IV datacenter regions with direct peering and low latency.",
};

export default async function LocationsPage() {
  const { regions } = await getCatalogData();

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-14 sm:px-6 md:pt-20">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#F5C542]">
            Locations
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#FAF6F0] sm:text-5xl">
            Low-latency regions.{" "}
            <span className="text-flame-gold">Built to reach fast.</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#A89F96] sm:text-base">
            Every region runs in carrier-neutral Tier III or Tier IV facilities
            with multi-homed BGP transit, N+1 power redundancy, and always-on
            DDoS scrubbing.
          </p>
        </Reveal>

        <div className="mt-10">
          <RegionMap showFilters showExtendedSpecs regions={regions} />
        </div>
      </section>

      <MetricsStrip />
      <CtaBanner />
    </>
  );
}
