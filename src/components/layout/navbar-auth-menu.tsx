"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Layers,
  LogOut,
  ShieldCheck,
  User,
} from "lucide-react";
import { signOutAction } from "@/actions/auth.actions";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type NavbarAuthState =
  | { kind: "guest" }
  | { kind: "admin"; label: string }
  | { kind: "user"; label: string };

export function NavbarGuestControls() {
  return (
    <div className="flex items-center gap-2.5">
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
        href="/request"
        className={cn(
          buttonVariants({ size: "sm" }),
          "bg-flame-solid shadow-flame h-9 rounded-lg px-4 font-semibold text-[#070606] transition-transform hover:scale-[1.02] hover:opacity-95"
        )}
      >
        Request Server
        <ArrowRight className="size-3.5" />
      </Link>
    </div>
  );
}

export function NavbarAuthMenu({ state }: { state: NavbarAuthState }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  if (state.kind === "guest") {
    return <NavbarGuestControls />;
  }

  if (state.kind === "admin") {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/admin"
          className={cn(
            buttonVariants({ size: "sm" }),
            "bg-flame-solid shadow-flame h-9 rounded-lg px-4 font-semibold text-[#070606] hover:opacity-95"
          )}
        >
          <ShieldCheck className="size-3.5" />
          Admin Panel
        </Link>
        <form action={signOutAction}>
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#F5C542]/24 bg-[#13100E] px-3 text-xs font-medium text-[#D8D0C8] transition-colors hover:border-[#F5C542]/50 hover:text-[#FFD875]"
          >
            <LogOut className="size-3.5" />
            Sign Out
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      <Link
        href="/request"
        className={cn(
          buttonVariants({ size: "sm" }),
          "bg-flame-solid shadow-flame h-9 rounded-lg px-4 font-semibold text-[#070606] hover:opacity-95"
        )}
      >
        Request Server
        <ArrowRight className="size-3.5" />
      </Link>

      <div ref={menuRef} className="relative">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#F5C542]/24 bg-[#13100E] px-3 text-xs font-medium text-[#FAF6F0] transition-colors hover:border-[#F5C542]/50 hover:text-[#FFD875]"
        >
          <User className="size-3.5 text-[#F5C542]" />
          <span className="max-w-[110px] truncate">{state.label}</span>
          <ChevronDown
            className={cn(
              "size-3.5 text-[#A89F96] transition-transform",
              open && "rotate-180"
            )}
          />
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.97 }}
              transition={{ duration: 0.16 }}
              className="obsidian-panel absolute right-0 mt-2 w-48 overflow-hidden rounded-xl p-1.5 shadow-[0_18px_48px_-16px_rgba(0,0,0,0.95)]"
            >
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="flex min-h-[38px] items-center gap-2 rounded-lg px-3 text-xs font-medium text-[#FAF6F0] transition-colors hover:bg-[#1B1512] hover:text-[#FFD875]"
              >
                <User className="size-3.5 text-[#F5C542]" />
                My Account
              </Link>
              <Link
                href="/pricing"
                onClick={() => setOpen(false)}
                className="flex min-h-[38px] items-center gap-2 rounded-lg px-3 text-xs font-medium text-[#D8D0C8] transition-colors hover:bg-[#1B1512] hover:text-[#FFD875]"
              >
                <Layers className="size-3.5 text-[#FF7A18]" />
                Explore Plans
              </Link>
              <div className="my-1 h-px bg-[#F5C542]/12" />
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="flex min-h-[38px] w-full items-center gap-2 rounded-lg px-3 text-left text-xs font-medium text-[#A89F96] transition-colors hover:bg-[#1B1512] hover:text-rose-300"
                >
                  <LogOut className="size-3.5" />
                  Sign Out
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
