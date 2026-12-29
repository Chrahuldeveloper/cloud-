import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BRAND_NAME } from "@/lib/constants";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Log in",
  description: `Sign in to your ${BRAND_NAME} Cloud control panel.`,
};

export default function LoginPage() {
  return (
    <div className="obsidian-panel rounded-2xl p-6 shadow-[0_32px_80px_-28px_rgba(0,0,0,0.95)] sm:p-7">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#FAF6F0]">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-[#A89F96]">
          UI preview only — Supabase auth is not connected yet.
        </p>
      </div>

      <div className="mt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="login-email" className="text-[#E6DDD3]">
            Email
          </Label>
          <Input
            id="login-email"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            className="min-h-[44px] border-[#F5C542]/20 bg-[#0A0807] text-[#FAF6F0] placeholder:text-[#6E655D]"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="login-password" className="text-[#E6DDD3]">
            Password
          </Label>
          <Input
            id="login-password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            className="min-h-[44px] border-[#F5C542]/20 bg-[#0A0807] text-[#FAF6F0] placeholder:text-[#6E655D]"
          />
        </div>
        <Button
          disabled
          className="bg-flame-solid shadow-flame min-h-[44px] w-full rounded-xl font-semibold text-[#070606] opacity-70"
        >
          Sign in (Auth stub)
        </Button>

        <Link
          href="/dashboard"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "min-h-[44px] w-full rounded-xl border-[#F5C542]/25 bg-[#0D0B0A] text-[#FFD875] hover:border-[#F5C542]/50 hover:bg-[#191411]"
          )}
        >
          Preview Dashboard UI
          <ArrowRight className="size-4" />
        </Link>
      </div>

      <p className="mt-6 text-center text-xs text-[#A89F96]">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-medium text-[#FFD875] hover:underline">
          Deploy your first server
        </Link>
      </p>
    </div>
  );
}
