"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#070606] px-6 text-center">
      <div className="obsidian-panel mb-6 flex size-16 items-center justify-center rounded-2xl text-[#FF7A18] shadow-[0_0_28px_-10px_rgba(255,77,28,0.6)]">
        <AlertTriangle className="size-7" />
      </div>
      <p className="font-mono text-xs uppercase tracking-widest text-[#F5C542]">
        Unexpected Error
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#FAF6F0]">
        Something went wrong
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#A89F96]">
        We ran into an issue rendering this page. Please retry or return to the
        home page.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          type="button"
          onClick={reset}
          className="bg-flame-solid shadow-flame min-h-[44px] rounded-xl px-5 font-semibold text-[#070606]"
        >
          <RotateCcw className="size-4" />
          Try again
        </Button>
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "min-h-[44px] rounded-xl border-[#F5C542]/28 bg-[#13100E] px-5 text-[#FAF6F0]"
          )}
        >
          Go home
        </Link>
      </div>
    </main>
  );
}
