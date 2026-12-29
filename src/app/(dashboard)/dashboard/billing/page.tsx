import type { Metadata } from "next";
import { MOCK_INVOICES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Billing",
};

export default function DashboardBillingPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#FAF6F0] sm:text-3xl">
          Billing
        </h1>
        <p className="mt-1 text-sm text-[#A89F96]">
          Mock credit balance and invoice history preview.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="obsidian-panel rounded-2xl p-6">
          <p className="text-xs uppercase tracking-wider text-[#A89F96]">
            Prepaid Balance
          </p>
          <p className="mt-2 text-4xl font-semibold tracking-tight text-flame-gold">
            $120.00
          </p>
          <p className="mt-1 font-mono text-xs text-[#8E847A]">
            Auto-refill disabled (preview)
          </p>
        </div>
        <div className="obsidian-panel rounded-2xl p-6">
          <p className="text-xs uppercase tracking-wider text-[#A89F96]">
            Current Cycle Estimate
          </p>
          <p className="mt-2 text-4xl font-semibold tracking-tight text-[#FAF6F0]">
            $42.00
          </p>
          <p className="mt-1 font-mono text-xs text-[#8E847A]">
            Across 3 mock instances
          </p>
        </div>
      </div>

      <div className="obsidian-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#F5C542]/14 bg-[#0D0B0A] font-mono text-xs uppercase tracking-wider text-[#FFD875]">
                <th className="px-5 py-3.5 font-medium">Invoice</th>
                <th className="px-4 py-3.5 font-medium">Date</th>
                <th className="px-4 py-3.5 font-medium">Period</th>
                <th className="px-4 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5C542]/10">
              {MOCK_INVOICES.map((inv) => (
                <tr key={inv.id} className="hover:bg-[#191411]">
                  <td className="px-5 py-3.5 font-mono text-[#FAF6F0]">
                    {inv.id}
                  </td>
                  <td className="px-4 py-3.5 text-[#A89F96]">{inv.date}</td>
                  <td className="px-4 py-3.5 text-[#C9C0B7]">{inv.period}</td>
                  <td className="px-4 py-3.5">
                    <span className="rounded-full border border-[#F5C542]/35 bg-[#F5C542]/12 px-2.5 py-0.5 font-mono text-[11px] text-[#FFD875]">
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#FAF6F0]">
                    {inv.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
