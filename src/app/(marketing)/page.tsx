import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { CustomVpsBuilder } from "@/components/marketing/custom-vps-builder";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { FeatureGrid } from "@/components/marketing/feature-grid";
import { Hero } from "@/components/marketing/hero";
import { MetricsStrip } from "@/components/marketing/metrics-strip";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { RegionMap } from "@/components/marketing/region-map";
import { Reveal } from "@/components/shared/reveal";
import { buttonVariants } from "@/components/ui/button";
import { getCatalogData } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export default async function HomePage() {
  const { plans, regions, osImages } = await getCatalogData();

  return (
    <>
      <Hero />
      <MetricsStrip />
      <FeatureGrid osImages={osImages} />

      {/* Preset Plans + Interactive Server Type Tabs */}
      <section className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-16 left-1/2 -z-10 h-72 w-4/5 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,77,28,0.12),transparent_70%)] blur-3xl"
        />
        <Reveal className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#F5C542]">
              Pricing
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#FAF6F0] sm:text-4xl">
              Simple plans starting at 2GB RAM
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A89F96] sm:text-base">
              Pick a tuned NVMe preset, switch to Dedicated pinned cores, or
              build an exact custom node. Monthly pricing is strictly capped.
            </p>
          </div>
          <Link
            href="/pricing"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "min-h-[42px] w-fit rounded-xl border-[#F5C542]/28 bg-[#13100E] px-4 text-[#FAF6F0] hover:border-[#F5C542]/55 hover:text-[#FFD875]"
            )}
          >
            Full comparison
            <ArrowRight className="size-4" />
          </Link>
        </Reveal>

        <PricingCards
          instanceId="home-pricing"
          plans={plans}
          regions={regions}
          osImages={osImages}
        />
      </section>

      {/* Interactive Custom VPS Builder */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16">
        <Reveal>
          <CustomVpsBuilder
            id="custom-builder"
            plans={plans}
            regions={regions}
            osImages={osImages}
          />
        </Reveal>
      </section>

      {/* Global Locations Teaser */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-24">
        <Reveal className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#F5C542]">
              Global Footprint
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#FAF6F0] sm:text-4xl">
              Deploy closer to every user
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A89F96] sm:text-base">
              Direct Tier-1 peering across India, Southeast Asia, Europe, and
              North America.
            </p>
          </div>
          <Link
            href="/locations"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "min-h-[42px] w-fit rounded-xl border-[#F5C542]/28 bg-[#13100E] px-4 text-[#FAF6F0] hover:border-[#F5C542]/55 hover:text-[#FFD875]"
            )}
          >
            Explore datacenters
            <ArrowRight className="size-4" />
          </Link>
        </Reveal>
        <RegionMap regions={regions} />
      </section>

      {/* FAQ Accordion */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 md:py-20">
        <Reveal className="mb-10 text-center">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#F5C542]">
            FAQ
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#FAF6F0] sm:text-4xl">
            Frequently asked questions
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#A89F96] sm:text-base">
            Clear answers about root access, upgrades, DDoS filtering, backups,
            and transparent billing.
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <FaqAccordion />
        </Reveal>
      </section>

      <CtaBanner />
    </>
  );
}
