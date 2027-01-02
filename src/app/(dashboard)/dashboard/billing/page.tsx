import { Suspense } from "react";
import type { Metadata } from "next";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { getUserInvoices, requireUser } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Billing",
};

function formatDate(iso: string) {
  return iso.slice(0, 10);
}

async function BillingContent() {
  await requireUser();
  const invoices = await getUserInvoices();

  const paidTotal = invoices
    .filter((i) => i.status === "paid")
    .reduce((sum, i) => sum + Number(i.amount_usd), 0);
  const pendingTotal = invoices
    .filter((i) => i.status === "pending")
    .reduce((sum, i) => sum + Number(i.amount_usd), 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#FAF6F0] sm:text-3xl">
          Billing
        </h1>
        <p className="mt-1 text-sm text-[#A89F96]">
          Your invoices and billing history protected by Row Level Security.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="obsidian-panel rounded-2xl p-6">
          <p className="text-xs uppercase tracking-wider text-[#A89F96]">
            Pending Amount
          </p>
          <p className="mt-2 text-4xl font-semibold tracking-tight text-flame-gold">
            ${pendingTotal.toFixed(2)}
          </p>
          <p className="mt-1 font-mono text-xs text-[#8E847A]">
            Across unpaid invoices
          </p>
        </div>
        <div className="obsidian-panel rounded-2xl p-6">
          <p className="text-xs uppercase tracking-wider text-[#A89F96]">
            Total Paid
          </p>
          <p className="mt-2 text-4xl font-semibold tracking-tight text-[#FAF6F0]">
            ${paidTotal.toFixed(2)}
          </p>
          <p className="mt-1 font-mono text-xs text-[#8E847A]">
            Lifetime settled invoices
          </p>
        </div>
      </div>

      <div className="obsidian-panel overflow-hidden rounded-2xl">
        {invoices.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#A89F96]">
            No invoices recorded yet. Deploying a server creates your first
            billing entry automatically.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#F5C542]/14 bg-[#0D0B0A] font-mono text-xs uppercase tracking-wider text-[#FFD875]">
                  <th className="px-5 py-3.5 font-medium">Invoice ID</th>
                  <th className="px-4 py-3.5 font-medium">Billing Period</th>
                  <th className="px-4 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5C542]/10">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#191411]">
                    <td className="px-5 py-3.5 font-mono text-xs text-[#FAF6F0]">
                      {inv.id.slice(0, 8)}…
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#C9C0B7]">
                      {formatDate(inv.billing_period_start)} →{" "}
                      {formatDate(inv.billing_period_end)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full border border-[#F5C542]/35 bg-[#F5C542]/12 px-2.5 py-0.5 font-mono text-[11px] capitalize text-[#FFD875]">
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#FAF6F0]">
                      ${Number(inv.amount_usd).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardBillingPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <BillingContent />
    </Suspense>
  );
}
