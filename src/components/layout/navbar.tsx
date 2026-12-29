"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import { BRAND_NAME, MARKETING_NAV_LINKS } from "@/lib/constants";
import { buttonVariants } from "@/components/ui/button";
import { BrandMark } from "@/components/shared/brand-mark";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-all duration-300",
        scrolled
          ? "border-b border-[#F5C542]/20 bg-[#070606]/82 backdrop-blur-xl shadow-[0_8px_30px_-20px_rgba(245,197,66,0.45)]"
          : "border-b border-transparent bg-[#070606]/45 backdrop-blur-md"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-[#FAF6F0]"
          onClick={() => setMobileOpen(false)}
        >
          <BrandMark />
          <span>{BRAND_NAME}</span>
          <span className="hidden rounded-full border border-[#F5C542]/25 bg-[#F5C542]/10 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#FFD875] sm:inline-flex">
            Cloud
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {MARKETING_NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "text-[#FFD875]"
                    : "text-[#A89F96] hover:text-[#FAF6F0]"
                )}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute inset-x-3 bottom-1 h-[2px] rounded-full bg-gradient-to-r from-[#FF4D1C] via-[#FF7A18] to-[#FFD875]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "h-9 px-3.5 text-[#D8D0C8] hover:bg-[#1B1613] hover:text-[#FAF6F0]"
            )}
          >
            Login
          </Link>
          <Link
            href="/signup"
            className={cn(
              buttonVariants({ size: "sm" }),
              "bg-flame-solid shadow-flame h-9 rounded-lg px-4 font-semibold text-[#070606] transition-transform hover:scale-[1.02] hover:opacity-95"
            )}
          >
            Deploy Server
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex size-11 items-center justify-center rounded-lg border border-[#F5C542]/20 bg-[#13100E] text-[#FAF6F0] transition-colors hover:border-[#F5C542]/40 md:hidden"
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-b border-[#F5C542]/20 bg-[#0D0B0A]/98 backdrop-blur-xl md:hidden"
          >
            <div className="space-y-1 px-4 pt-3 pb-5">
              {MARKETING_NAV_LINKS.map((link) => {
                const isActive = pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-[#FF5D1A]/15 text-[#FFD875] ring-1 ring-[#F5C542]/25"
                        : "text-[#D8D0C8] hover:bg-[#1A1512]"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-medium text-[#D8D0C8] transition-colors hover:bg-[#1A1512]"
              >
                Console Preview
              </Link>
              <div className="mt-4 grid grid-cols-2 gap-2.5 pt-3 border-t border-[#F5C542]/12">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "min-h-[44px] border-[#F5C542]/25 bg-[#13100E] text-[#FAF6F0]"
                  )}
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    buttonVariants(),
                    "bg-flame-solid shadow-flame min-h-[44px] font-semibold text-[#070606]"
                  )}
                >
                  Deploy
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
