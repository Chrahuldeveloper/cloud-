import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { ComparisonTable } from "@/components/marketing/comparison-table";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { CustomVpsBuilder } from "@/components/marketing/custom-vps-builder";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { Reveal } from "@/components/shared/reveal";
import { getCatalogData } from "@/lib/catalog";
import { SERVER_ADDONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Transparent VPS and Dedicated server pricing starting at 2GB RAM / $6 per month.",
};

export default async function PricingPage() {
  const { plans, regions, osImages } = await getCatalogData();

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-12 sm:px-6 md:pt-20">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#F5C542]">
            Pricing
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#FAF6F0] sm:text-5xl">
            Predictable cloud pricing.
            <span className="text-flame-gold"> Zero traps.</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#A89F96] sm:text-base">
            Every plan includes full root access, a dedicated IPv4 + /64 IPv6,
            always-on DDoS protection, and free inbound bandwidth. Hourly
            billing is capped at the monthly rate.
          </p>
        </Reveal>

        <div className="mt-12">
          <PricingCards
            instanceId="pricing-page"
            plans={plans}
            regions={regions}
            osImages={osImages}
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <Reveal>
          <CustomVpsBuilder
            id="builder"
            plans={plans}
            regions={regions}
            osImages={osImages}
          />
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <Reveal className="mb-8">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#F5C542]">
            Specs Matrix
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#FAF6F0] sm:text-3xl">
            Full Plan Comparison
          </h2>
          <p className="mt-2 text-sm text-[#A89F96]">
            Scroll horizontally on smaller screens to inspect every Shared and
            Dedicated configuration.
          </p>
        </Reveal>
        <Reveal delay={0.06}>
          <ComparisonTable plans={plans} />
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <Reveal className="mb-8">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#F5C542]">
            Optional Add-ons
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#FAF6F0] sm:text-3xl">
            Scale operations when you need it
          </h2>
        </Reveal>

        <div className="grid gap-4 md:grid-cols-3">
          {SERVER_ADDONS.map((addon, idx) => (
            <Reveal key={addon.id} delay={idx * 0.06}>
              <div
                className={cn(
                  "obsidian-panel flex h-full flex-col justify-between rounded-2xl p-6 transition-all hover:border-[#F5C542]/40",
                  addon.highlight && "border-[#F5C542]/38"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-[#FAF6F0]">
                      {addon.name}
                    </h3>
                    {addon.highlight && (
                      <Sparkles className="size-4 text-[#F5C542]" />
                    )}
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A89F96]">
                    {addon.description}
                  </p>
                </div>
                <p className="mt-5 font-mono text-lg font-semibold text-[#FFD875]">
                  {addon.priceLabel}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
