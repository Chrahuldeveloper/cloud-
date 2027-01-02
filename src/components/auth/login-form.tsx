"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { loginAction, type AuthActionState } from "@/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const INITIAL_STATE: AuthActionState = { status: "idle", message: "" };

export function LoginForm({
  nextPath,
  initialError,
}: {
  nextPath?: string;
  initialError?: string;
}) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE
  );

  const errorMessage =
    state.status === "error" ? state.message : initialError ?? "";

  return (
    <form action={formAction} className="mt-6 space-y-4">
      {nextPath && <input type="hidden" name="next" value={nextPath} />}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="login-email" className="text-[#E6DDD3]">
          Email
        </Label>
        <Input
          id="login-email"
          name="email"
          type="email"
          required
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
          name="password"
          type="password"
          required
          placeholder="••••••••"
          autoComplete="current-password"
          className="min-h-[44px] border-[#F5C542]/20 bg-[#0A0807] text-[#FAF6F0] placeholder:text-[#6E655D]"
        />
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="bg-flame-solid shadow-flame min-h-[44px] w-full rounded-xl font-semibold text-[#070606] transition-opacity hover:opacity-95"
      >
        {isPending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Signing in...
          </>
        ) : (
          <>
            Sign in
            <ArrowRight className="size-4" />
          </>
        )}
      </Button>

      <p className="pt-2 text-center text-xs text-[#A89F96]">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-medium text-[#FFD875] hover:underline"
        >
          Deploy your first server
        </Link>
      </p>
    </form>
  );
}
