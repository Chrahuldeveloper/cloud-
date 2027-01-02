"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[360px] max-w-lg flex-col items-center justify-center text-center">
      <div className="obsidian-panel flex size-14 items-center justify-center rounded-2xl text-[#FF7A18]">
        <AlertTriangle className="size-6" />
      </div>
      <h2 className="mt-5 text-xl font-semibold text-[#FAF6F0]">
        Unable to load dashboard data
      </h2>
      <p className="mt-2 text-sm text-[#A89F96]">
        A temporary error occurred while contacting our infrastructure. Please
        try again.
      </p>
      <Button
        type="button"
        onClick={reset}
        className="bg-flame-solid shadow-flame mt-6 min-h-[42px] rounded-xl px-5 font-semibold text-[#070606]"
      >
        <RotateCcw className="size-4" />
        Retry
      </Button>
    </div>
  );
}
