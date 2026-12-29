import Link from "next/link";
import { BRAND_EMAIL, BRAND_NAME } from "@/lib/constants";
import { BrandMark } from "@/components/shared/brand-mark";

const FOOTER_COLUMNS = [
  {
    title: "Platform",
    links: [
      { label: "NVMe VPS Plans", href: "/pricing" },
      { label: "Custom Builder", href: "/pricing#builder" },
      { label: "Global Locations", href: "/locations" },
      { label: "Control Panel", href: "/dashboard" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Quickstart Guide", href: "/docs" },
      { label: "SSH Hardening", href: "/docs#ssh-setup" },
      { label: "OS Templates", href: "/docs#os-templates" },
      { label: "Firewall Basics", href: "/docs#firewall-basics" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Deploy Server", href: "/signup" },
      { label: "Server Overview", href: "/dashboard/servers" },
      { label: "Billing Preview", href: "/dashboard/billing" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-auto border-t border-[#F5C542]/14 bg-[#070606]">
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-[#FF7A18]/50 to-transparent"
      />
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-[#FAF6F0]"
            >
              <BrandMark />
              <span>{BRAND_NAME} Cloud</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A89F96]">
              AMD EPYC compute paired with Gen4 NVMe arrays across global Tier
              III &amp; Tier IV facilities. Built for developers who care about
              latency, predictable billing, and pure root control.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#F5C542]/20 bg-[#13100E] px-3 py-1.5 text-xs text-[#D8D0C8]">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F5C542] opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-[#FFD875]" />
              </span>
              All core regions operational · 99.99% SLA
            </div>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="font-mono text-xs font-medium uppercase tracking-widest text-[#FFD875]">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-[#A89F96] transition-colors hover:text-[#FAF6F0]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#F5C542]/12 pt-6 text-xs text-[#8E847A] sm:flex-row sm:items-center">
          <p>
            © 2026 {BRAND_NAME} Cloud. Frontend preview with mock data.
          </p>
          <p className="font-mono text-[#A89F96]">{BRAND_EMAIL}</p>
        </div>
      </div>
    </footer>
  );
}
