import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, PanelCard } from "@/components/dashboard/PanelCard";
import { CreditCard, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";

export const Route = createFileRoute("/_app/payments")({
  head: () => ({ meta: [{ title: "Payments — AntheticPlus Admin" }] }),
  component: PaymentsPage,
});

const PAYOUTS = [
  { id: "PO-7421", date: "Jun 24, 2026", amount: 18420, status: "Completed", method: "Bank •• 8821" },
  { id: "PO-7420", date: "Jun 17, 2026", amount: 14210, status: "Completed", method: "Bank •• 8821" },
  { id: "PO-7419", date: "Jun 10, 2026", amount: 16900, status: "Completed", method: "Bank •• 8821" },
  { id: "PO-7418", date: "Jun 03, 2026", amount: 12320, status: "Completed", method: "Bank •• 8821" },
];

function PaymentsPage() {
  return (
    <>
      <PageHeader title="Payments" description="Balance, payouts and payment methods." />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Available Balance" numericValue={42180} prefix="$" delta={6.2} icon={CreditCard} delay={0} />
        <StatCard label="In Transit" numericValue={18420} prefix="$" delta={2.1} icon={ArrowUpFromLine} delay={60} />
        <StatCard label="Lifetime Payout" numericValue={1248320} prefix="$" delta={14.8} icon={ArrowDownToLine} delay={120} />
      </div>

      <PanelCard title="Recent Payouts" subtitle="Settled to your bank">
        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-sm min-w-[560px]">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground border-b border-border">
                <th className="font-semibold py-2.5">Payout</th>
                <th className="font-semibold py-2.5">Date</th>
                <th className="font-semibold py-2.5">Method</th>
                <th className="font-semibold py-2.5 text-right">Amount</th>
                <th className="font-semibold py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {PAYOUTS.map((p, i) => (
                <tr key={p.id} className="border-b border-border/60 last:border-0 hover:bg-muted/40 transition-base animate-float-up" style={{ animationDelay: `${i * 40}ms` }}>
                  <td className="py-3 font-mono text-xs">{p.id}</td>
                  <td className="py-3 text-muted-foreground">{p.date}</td>
                  <td className="py-3 text-muted-foreground">{p.method}</td>
                  <td className="py-3 text-right font-semibold tabular-nums">${p.amount.toLocaleString()}</td>
                  <td className="py-3 text-right">
                    <span className="inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold bg-success/10 text-success">{p.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PanelCard>
    </>
  );
}
