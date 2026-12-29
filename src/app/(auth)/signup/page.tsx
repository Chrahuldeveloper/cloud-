import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { BRAND_NAME } from "@/lib/constants";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Sign up",
  description: `Create your ${BRAND_NAME} Cloud account and launch an NVMe VPS.`,
};

export default function SignupPage() {
  return (
    <div className="obsidian-panel rounded-2xl p-6 shadow-[0_32px_80px_-28px_rgba(0,0,0,0.95)] sm:p-7">
      <div>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#F5C542]/30 bg-[#F5C542]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#FFD875]">
          <Sparkles className="size-3" />
          Starts at $6/mo
        </span>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#FAF6F0]">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-[#A89F96]">
          UI preview only — Supabase registration is not connected yet.
        </p>
      </div>

      <div className="mt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="signup-name" className="text-[#E6DDD3]">
            Full name
          </Label>
          <Input
            id="signup-name"
            type="text"
            placeholder="Alex Rivera"
            autoComplete="name"
            className="min-h-[44px] border-[#F5C542]/20 bg-[#0A0807] text-[#FAF6F0] placeholder:text-[#6E655D]"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="signup-email" className="text-[#E6DDD3]">
            Email
          </Label>
          <Input
            id="signup-email"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            className="min-h-[44px] border-[#F5C542]/20 bg-[#0A0807] text-[#FAF6F0] placeholder:text-[#6E655D]"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="signup-password" className="text-[#E6DDD3]">
            Password
          </Label>
          <Input
            id="signup-password"
            type="password"
            placeholder="Create a strong password"
            autoComplete="new-password"
            className="min-h-[44px] border-[#F5C542]/20 bg-[#0A0807] text-[#FAF6F0] placeholder:text-[#6E655D]"
          />
        </div>
        <Button
          disabled
          className="bg-flame-solid shadow-flame min-h-[44px] w-full rounded-xl font-semibold text-[#070606] opacity-70"
        >
          Create account (Auth stub)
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
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-[#FFD875] hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
