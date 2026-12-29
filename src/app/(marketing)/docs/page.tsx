import type { Metadata } from "next";
import { DocsShell } from "@/components/marketing/docs-shell";
import { Reveal } from "@/components/shared/reveal";
import { BRAND_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Docs",
  description: `Quickstart guides, SSH setup, OS templates, and firewall basics for ${BRAND_NAME} Cloud.`,
};

export default function DocsPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
      <Reveal className="mb-12 max-w-2xl">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#F5C542]">
          Documentation
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#FAF6F0] sm:text-5xl">
          Guides &amp; <span className="text-flame-gold">Quickstart</span>
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#A89F96] sm:text-base">
          Practical setup notes for launching, securing, and running production
          workloads on {BRAND_NAME} NVMe virtual servers.
        </p>
      </Reveal>

      <DocsShell />
    </section>
  );
}
