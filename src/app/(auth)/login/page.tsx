import { Suspense } from "react";
import type { Metadata } from "next";
import { BRAND_NAME } from "@/lib/constants";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Log in",
  description: `Sign in to your ${BRAND_NAME} Cloud control panel.`,
};

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const initialError =
    params.error === "auth_callback_failed"
      ? "That confirmation link expired or was invalid. Please try signing in again."
      : undefined;

  return <LoginForm nextPath={params.next} initialError={initialError} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  return (
    <div className="obsidian-panel rounded-2xl p-6 shadow-[0_32px_80px_-28px_rgba(0,0,0,0.95)] sm:p-7">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#FAF6F0]">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-[#A89F96]">
          Sign in to manage your NVMe servers, SSH keys, and billing.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="mt-6 h-56 animate-pulse rounded-xl bg-white/5" />
        }
      >
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
