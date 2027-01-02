"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Server,
  Settings,
} from "lucide-react";
import { signOutAction } from "@/actions/auth.actions";
import { BRAND_NAME, DASHBOARD_NAV_LINKS } from "@/lib/constants";
import { BrandMark } from "@/components/shared/brand-mark";
import { cn } from "@/lib/utils";

const ICONS = {
  "/dashboard": LayoutDashboard,
  "/dashboard/servers": Server,
  "/dashboard/billing": CreditCard,
  "/dashboard/settings": Settings,
} as const;

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-[#F5C542]/14 bg-[#0D0B0A] text-[#FAF6F0] md:min-h-screen md:w-64 md:border-r md:border-b-0">
      <div className="flex h-16 items-center justify-between border-b border-[#F5C542]/14 px-5">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-sm font-semibold tracking-tight"
        >
          <BrandMark />
          <span>{BRAND_NAME} Cloud</span>
        </Link>
        <form action={signOutAction} className="md:hidden">
          <button
            type="submit"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#F5C542]/18 px-2.5 text-xs text-[#A89F96] hover:text-[#FFD875]"
          >
            <LogOut className="size-3.5" />
            Sign out
          </button>
        </form>
      </div>

      <nav className="flex flex-1 gap-1.5 overflow-x-auto p-3 md:flex-col">
        {DASHBOARD_NAV_LINKS.map((item) => {
          const Icon =
            ICONS[item.href as keyof typeof ICONS] ?? LayoutDashboard;
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-[42px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                isActive
                  ? "bg-gradient-to-r from-[#FF4D1C]/20 to-[#F5C542]/10 text-[#FFD875] ring-1 ring-[#F5C542]/30"
                  : "text-[#A89F96] hover:bg-[#191411] hover:text-[#FAF6F0]"
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="hidden space-y-2 border-t border-[#F5C542]/14 p-4 md:block">
        <Link
          href="/"
          className="flex min-h-[40px] items-center justify-between rounded-lg px-3 py-2 text-xs text-[#A89F96] transition-colors hover:bg-[#191411] hover:text-[#FAF6F0]"
        >
          <span>Marketing site</span>
          <ExternalLink className="size-3.5" />
        </Link>
        <form action={signOutAction}>
          <button
            type="submit"
            className="flex min-h-[40px] w-full items-center gap-2 rounded-lg border border-[#F5C542]/18 bg-[#13100E] px-3 text-xs font-medium text-[#D8D0C8] transition-colors hover:border-[#F5C542]/40 hover:text-[#FFD875]"
          >
            <LogOut className="size-3.5" />
            <span>Sign out</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
