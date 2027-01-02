"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { signupAction, type AuthActionState } from "@/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const INITIAL_STATE: AuthActionState = { status: "idle", message: "" };

export function SignupForm() {
  const [state, formAction, isPending] = useActionState(
    signupAction,
    INITIAL_STATE
  );

  return (
    <form action={formAction} className="mt-6 space-y-4">
      {state.status === "error" && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-400" />
          <span>{state.message}</span>
        </div>
      )}

      {state.status === "success" && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-[#F5C542]/40 bg-[#F5C542]/12 p-3 text-xs text-[#FFD875]"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#FFD875]" />
          <span>{state.message}</span>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="signup-name" className="text-[#E6DDD3]">
          Full name
        </Label>
        <Input
          id="signup-name"
          name="fullName"
          type="text"
          required
          minLength={2}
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
          name="email"
          type="email"
          required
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
          name="password"
          type="password"
          required
          minLength={8}
          placeholder="Minimum 8 characters"
          autoComplete="new-password"
          className="min-h-[44px] border-[#F5C542]/20 bg-[#0A0807] text-[#FAF6F0] placeholder:text-[#6E655D]"
        />
      </div>

      <Button
        type="submit"
        disabled={isPending || state.status === "success"}
        className="bg-flame-solid shadow-flame min-h-[44px] w-full rounded-xl font-semibold text-[#070606] transition-opacity hover:opacity-95"
      >
        {isPending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Creating account...
          </>
        ) : (
          <>
            Create account
            <ArrowRight className="size-4" />
          </>
        )}
      </Button>

      <p className="pt-2 text-center text-xs text-[#A89F96]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-[#FFD875] hover:underline"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
