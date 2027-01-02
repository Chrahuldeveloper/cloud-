import { AdminSidebar } from "@/components/layout/admin-sidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#070606] md:flex-row">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-[#F5C542]/14 bg-[#0B0908]/85 px-4 backdrop-blur-md sm:px-6">
          <p className="font-mono text-xs uppercase tracking-wider text-[#A89F96]">
            Internal Operations Console
          </p>
          <span className="hidden rounded-full border border-[#F5C542]/30 bg-[#F5C542]/10 px-2.5 py-1 font-mono text-[11px] text-[#FFD875] sm:inline-flex">
            12h Lead Response SLA
          </span>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
