import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
}

/**
 * Geometric glowing emblem for Veltro (obsidian + orange-gold spark).
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <span
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#140F0C] ring-1 ring-[#F5C542]/35 shadow-[0_0_20px_-4px_rgba(255,93,26,0.7)]",
        className
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="size-4.5"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="veltro-mark-grad" x1="0" y1="0" x2="24" y2="24">
            <stop offset="0%" stopColor="#FF4D1C" />
            <stop offset="55%" stopColor="#FF7A18" />
            <stop offset="100%" stopColor="#FFD875" />
          </linearGradient>
        </defs>
        <path
          d="M4 6.5L12 19L20 6.5H16.2L12 13.3L7.8 6.5H4Z"
          fill="url(#veltro-mark-grad)"
        />
        <circle cx="12" cy="5.5" r="1.6" fill="#FFD875" />
      </svg>
    </span>
  );
}
