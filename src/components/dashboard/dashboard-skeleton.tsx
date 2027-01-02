export function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-44 animate-pulse rounded-lg bg-[#181311]" />
        <div className="h-4 w-72 animate-pulse rounded-md bg-[#14100E]" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="obsidian-panel h-28 animate-pulse rounded-2xl"
          />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="obsidian-panel h-44 animate-pulse rounded-2xl"
          />
        ))}
      </div>
    </div>
  );
}
