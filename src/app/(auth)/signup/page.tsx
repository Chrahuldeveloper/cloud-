import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { BRAND_NAME } from "@/lib/constants";
import { SignupForm } from "@/components/auth/signup-form";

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
          Launch isolated AMD EPYC + Gen4 NVMe servers in under 25 seconds.
        </p>
      </div>

      <SignupForm />
    </div>
  );
}
