import type { ServerStatus } from "@/types/server.types";
import { cn } from "@/lib/utils";

type AnyServerStatus = ServerStatus | "terminated";

const STATUS_STYLES: Record<
  AnyServerStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  running: {
    label: "Running",
    dotClass: "bg-[#FFD875] shadow-[0_0_8px_#FFD875]",
    badgeClass: "border-[#F5C542]/40 bg-[#F5C542]/12 text-[#FFD875]",
  },
  provisioning: {
    label: "Provisioning",
    dotClass: "bg-[#FF7A18] animate-pulse shadow-[0_0_8px_#FF7A18]",
    badgeClass: "border-[#FF7A18]/40 bg-[#FF5D1A]/12 text-[#FFA366]",
  },
  restarting: {
    label: "Restarting",
    dotClass: "bg-[#FF9E44] animate-pulse",
    badgeClass: "border-[#FF9E44]/35 bg-[#FF9E44]/10 text-[#FFBA75]",
  },
  stopped: {
    label: "Stopped",
    dotClass: "bg-[#8E847A]",
    badgeClass: "border-white/15 bg-white/5 text-[#A89F96]",
  },
  suspended: {
    label: "Suspended",
    dotClass: "bg-[#FF4D1C]",
    badgeClass: "border-[#FF4D1C]/40 bg-[#FF4D1C]/12 text-[#FF8866]",
  },
  terminated: {
    label: "Terminated",
    dotClass: "bg-zinc-500",
    badgeClass: "border-white/10 bg-white/5 text-[#8E847A]",
  },
  error: {
    label: "Error",
    dotClass: "bg-rose-400",
    badgeClass: "border-rose-500/40 bg-rose-500/12 text-rose-300",
  },
};

export function StatusBadge({ status }: { status: AnyServerStatus }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.provisioning;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium whitespace-nowrap",
        style.badgeClass
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dotClass)} />
      <span>{style.label}</span>
    </span>
  );
}
