"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  Copy,
  KeyRound,
  Layers,
  Shield,
  Terminal,
} from "lucide-react";
import { BRAND_NAME, BRAND_SLUG, OS_IMAGES } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface DocSection {
  id: string;
  title: string;
  label: string;
  icon: typeof Terminal;
}

const NAV_SECTIONS: DocSection[] = [
  { id: "quickstart", title: "Quickstart", label: "Quickstart", icon: Terminal },
  { id: "ssh-setup", title: "SSH Setup", label: "SSH Setup", icon: KeyRound },
  {
    id: "os-templates",
    title: "OS Templates",
    label: "OS Templates",
    icon: Layers,
  },
  {
    id: "firewall-basics",
    title: "Firewall Basics",
    label: "Firewall Basics",
    icon: Shield,
  },
];

function CodeBlock({
  label,
  code,
}: {
  label: string;
  code: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in non-secure contexts
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[#F5C542]/18 bg-[#090706]">
      <div className="flex items-center justify-between border-b border-[#F5C542]/12 bg-[#110D0B] px-4 py-2">
        <span className="font-mono text-[11px] text-[#A89F96]">{label}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[28px] items-center gap-1.5 rounded-md border border-[#F5C542]/20 bg-[#17120F] px-2.5 font-mono text-[11px] text-[#FFD875] transition-colors hover:border-[#F5C542]/45"
        >
          {copied ? (
            <>
              <Check className="size-3" />
              Copied
            </>
          ) : (
            <>
              <Copy className="size-3" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#FAF6F0] sm:text-[13px]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function DocsShell() {
  const [activeId, setActiveId] = useState("quickstart");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentLabel =
    NAV_SECTIONS.find((s) => s.id === activeId)?.label ?? "Quickstart";

  const scrollToSection = (id: string) => {
    setActiveId(id);
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Mobile collapsible sidebar */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="obsidian-panel flex min-h-[48px] w-full items-center justify-between rounded-xl px-4 text-sm font-medium text-[#FAF6F0]"
        >
          <span>Docs Navigation · {currentLabel}</span>
          <ChevronDown
            className={cn(
              "size-4 text-[#F5C542] transition-transform",
              mobileMenuOpen && "rotate-180"
            )}
          />
        </button>
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-2 overflow-hidden rounded-xl border border-[#F5C542]/18 bg-[#0D0B0A]"
            >
              <nav className="space-y-1 p-2">
                {NAV_SECTIONS.map((section) => {
                  const Icon = section.icon;
                  const active = activeId === section.id;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => scrollToSection(section.id)}
                      className={cn(
                        "flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm transition-colors",
                        active
                          ? "bg-[#FF5D1A]/15 text-[#FFD875]"
                          : "text-[#A89F96] hover:bg-[#191411] hover:text-[#FAF6F0]"
                      )}
                    >
                      <Icon className="size-4" />
                      {section.label}
                    </button>
                  );
                })}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop sticky sidebar */}
      <aside className="hidden lg:col-span-3 lg:block">
        <div className="obsidian-panel sticky top-24 rounded-2xl p-4">
          <p className="mb-3 px-3 font-mono text-[11px] uppercase tracking-widest text-[#F5C542]">
            On this page
          </p>
          <nav className="space-y-1">
            {NAV_SECTIONS.map((section) => {
              const Icon = section.icon;
              const active = activeId === section.id;
              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => scrollToSection(section.id)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                    active
                      ? "bg-gradient-to-r from-[#FF4D1C]/20 to-[#F5C542]/10 text-[#FFD875] ring-1 ring-[#F5C542]/28"
                      : "text-[#A89F96] hover:bg-[#1B1512] hover:text-[#FAF6F0]"
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span>{section.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Content */}
      <div className="space-y-12 lg:col-span-9">
        <section id="quickstart" className="scroll-mt-24 space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-[#FAF6F0]">
            Quickstart
          </h2>
          <p className="text-sm leading-relaxed text-[#A89F96] sm:text-base">
            Deploy your first {BRAND_NAME} NVMe instance using the CLI preview
            syntax below. Choose a region code (e.g. <code>blr1</code>,{" "}
            <code>sgp1</code>, <code>fra1</code>) and an OS template to boot to
            a clean SSH prompt in under 25 seconds.
          </p>
          <CodeBlock
            label="bash · Deploy a 2GB Starter VPS"
            code={`# Install the ${BRAND_SLUG} CLI (coming soon)
curl -fsSL https://get.${BRAND_SLUG}.cloud | sh

# Launch a 2GB RAM NVMe instance in Mumbai
${BRAND_SLUG} deploy --ram 2gb --cpu 1 --nvme 40gb --region blr1 --os ubuntu-24.04

# Connect over SSH once ready
ssh root@149.28.114.88`}
          />
        </section>

        <section
          id="ssh-setup"
          className="scroll-mt-24 space-y-4 border-t border-[#F5C542]/12 pt-10"
        >
          <h2 className="text-2xl font-semibold tracking-tight text-[#FAF6F0]">
            SSH Setup &amp; Hardening
          </h2>
          <p className="text-sm leading-relaxed text-[#A89F96] sm:text-base">
            We strongly recommend ED25519 SSH keys rather than password logins.
            Generate a key pair locally, upload the public key in Settings, and
            disable password authentication on your server.
          </p>
          <CodeBlock
            label="bash · Generate ED25519 key"
            code={`ssh-keygen -t ed25519 -C "ops@${BRAND_SLUG}.cloud"
cat ~/.ssh/id_ed25519.pub`}
          />
        </section>

        <section
          id="os-templates"
          className="scroll-mt-24 space-y-4 border-t border-[#F5C542]/12 pt-10"
        >
          <h2 className="text-2xl font-semibold tracking-tight text-[#FAF6F0]">
            1-Click OS Templates
          </h2>
          <p className="text-sm leading-relaxed text-[#A89F96] sm:text-base">
            Every {BRAND_NAME} instance boots from clean, cryptographically
            verified minimal images tuned for NVMe I/O and cloud-init.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {OS_IMAGES.map((os) => (
              <div
                key={os.id}
                className="obsidian-panel rounded-xl p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[#FAF6F0]">{os.name}</span>
                  <span className="rounded-md border border-[#F5C542]/22 bg-[#0D0B0A] px-2 py-0.5 font-mono text-[10px] text-[#FFD875]">
                    {os.architecture}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#A89F96]">{os.tagline}</p>
                <p className="mt-2 font-mono text-[11px] text-[#FF9E44]">
                  --os {os.slug}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="firewall-basics"
          className="scroll-mt-24 space-y-4 border-t border-[#F5C542]/12 pt-10"
        >
          <h2 className="text-2xl font-semibold tracking-tight text-[#FAF6F0]">
            Firewall Basics
          </h2>
          <p className="text-sm leading-relaxed text-[#A89F96] sm:text-base">
            Always-on L3/L4 DDoS scrubbing runs automatically at the edge. Inside
            your instance, lock down open ports with <code>ufw</code> before
            exposing production services.
          </p>
          <CodeBlock
            label="bash · Baseline UFW rules"
            code={`sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status verbose`}
          />
        </section>
      </div>
    </div>
  );
}
