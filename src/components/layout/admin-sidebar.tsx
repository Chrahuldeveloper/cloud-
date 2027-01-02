"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Globe2,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { signOutAction } from "@/actions/auth.actions";
import { BRAND_NAME } from "@/lib/constants";
import { BrandMark } from "@/components/shared/brand-mark";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Requests", href: "/admin/requests", icon: Inbox },
  { label: "VPS Plans", href: "/admin/plans", icon: Layers },
  { label: "Regions", href: "/admin/regions", icon: Globe2 },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-[#F5C542]/18 bg-[#0D0B0A] text-[#FAF6F0] md:min-h-screen md:w-64 md:border-r md:border-b-0">
      <div className="flex h-16 items-center justify-between border-b border-[#F5C542]/14 px-5">
        <Link
          href="/admin"
          className="flex items-center gap-2.5 text-sm font-semibold tracking-tight"
        >
          <BrandMark />
          <span>{BRAND_NAME}</span>
          <span className="rounded-md border border-[#F5C542]/35 bg-[#F5C542]/12 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#FFD875]">
            Admin
          </span>
        </Link>
        <form action={signOutAction} className="md:hidden">
          <button
            type="submit"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#F5C542]/24 bg-[#13100E] px-3 text-xs font-medium text-[#FFD875] hover:border-[#F5C542]/50"
          >
            <LogOut className="size-3.5" />
            <span>Sign out</span>
          </button>
        </form>
      </div>

      <nav className="flex flex-1 gap-1.5 overflow-x-auto p-3 md:flex-col">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-[42px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                isActive
                  ? "bg-gradient-to-r from-[#FF4D1C]/22 to-[#F5C542]/12 text-[#FFD875] ring-1 ring-[#F5C542]/35"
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
        <div className="flex items-center gap-2 rounded-xl border border-[#F5C542]/20 bg-[#13100E] px-3 py-2.5 text-xs text-[#FFD875]">
          <ShieldCheck className="size-4 shrink-0" />
          <span className="truncate font-mono text-[11px]">role = admin</span>
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-[#8E847A]">
          Sign out below to preview the public site as a guest.
        </p>
        <form action={signOutAction}>
          <button
            type="submit"
            className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-[#F5C542]/30 bg-[#13100E] px-3 text-xs font-semibold text-[#FFD875] transition-colors hover:border-[#F5C542]/60 hover:bg-[#1B1512]"
          >
            <LogOut className="size-3.5" />
            <span>Sign out</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
