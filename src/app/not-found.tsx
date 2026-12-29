import Link from "next/link";
import { ArrowLeft, ServerOff } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#070606] px-6 text-center">
      <div className="obsidian-panel mb-6 flex size-16 items-center justify-center rounded-2xl text-[#FFD875] shadow-[0_0_28px_-10px_rgba(255,93,26,0.6)]">
        <ServerOff className="size-7" />
      </div>
      <p className="font-mono text-sm font-medium text-[#F5C542]">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#FAF6F0]">
        Route not found
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#A89F96]">
        The page or resource you requested does not exist or has moved.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className={cn(
            buttonVariants(),
            "bg-flame-solid shadow-flame min-h-[44px] rounded-xl px-5 font-semibold text-[#070606]"
          )}
        >
          <ArrowLeft className="size-4" />
          Back to home
        </Link>
        <Link
          href="/pricing"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "min-h-[44px] rounded-xl border-[#F5C542]/28 bg-[#13100E] px-5 text-[#FAF6F0] hover:border-[#F5C542]/55 hover:text-[#FFD875]"
          )}
        >
          View pricing
        </Link>
      </div>
    </main>
  );
}
