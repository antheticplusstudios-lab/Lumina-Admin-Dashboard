import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { FileText, Download, FileSpreadsheet, Calendar, TrendingUp } from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar, Legend,
} from "recharts";
import { PageHeader } from "@/components/dashboard/PanelCard";
import { downloadCSV, exportReportPDF } from "@/lib/exporters";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/reports")({ component: ReportsPage });

const MONTHLY = [
  { m: "Jan", revenue: 18400, orders: 240, refunds: 600 },
  { m: "Feb", revenue: 22100, orders: 290, refunds: 540 },
  { m: "Mar", revenue: 19800, orders: 265, refunds: 720 },
  { m: "Apr", revenue: 27600, orders: 340, refunds: 480 },
  { m: "May", revenue: 31200, orders: 410, refunds: 510 },
  { m: "Jun", revenue: 29800, orders: 395, refunds: 660 },
  { m: "Jul", revenue: 36400, orders: 470, refunds: 590 },
  { m: "Aug", revenue: 42100, orders: 540, refunds: 700 },
  { m: "Sep", revenue: 39700, orders: 510, refunds: 620 },
  { m: "Oct", revenue: 46200, orders: 590, refunds: 540 },
  { m: "Nov", revenue: 51800, orders: 650, refunds: 580 },
  { m: "Dec", revenue: 58400, orders: 720, refunds: 690 },
];

const CHANNEL = [
  { channel: "Direct", sessions: 18420, conv: 4.2 },
  { channel: "Organic", sessions: 12390, conv: 3.6 },
  { channel: "Paid Search", sessions: 8210, conv: 5.1 },
  { channel: "Social", sessions: 6740, conv: 2.8 },
  { channel: "Email", sessions: 4120, conv: 6.4 },
];

function ReportsPage() {
  const [range, setRange] = useState<"12m" | "6m" | "3m">("12m");
  const dataRef = useRef<HTMLDivElement>(null);

  const months = range === "3m" ? 3 : range === "6m" ? 6 : 12;
  const slice = MONTHLY.slice(-months);
  const totalRev = slice.reduce((a, b) => a + b.revenue, 0);
  const totalOrders = slice.reduce((a, b) => a + b.orders, 0);
  const totalRefunds = slice.reduce((a, b) => a + b.refunds, 0);
  const aov = totalRev / Math.max(1, totalOrders);

  function exportPDF() {
    exportReportPDF({
      title: "Analytics Report",
      subtitle: `Period: last ${months} months · generated ${new Date().toLocaleString()}`,
      filename: `analytics-report-${months}m.pdf`,
      sections: [
        {
          title: "Executive summary",
          summary: `Total revenue of $${totalRev.toLocaleString()} across ${totalOrders.toLocaleString()} orders, with an average order value of $${aov.toFixed(2)}. Refunds totalled $${totalRefunds.toLocaleString()} — about ${((totalRefunds / totalRev) * 100).toFixed(1)}% of gross revenue.`,
        },
        {
          title: "Monthly performance",
          table: {
            head: ["Month", "Revenue ($)", "Orders", "Refunds ($)"],
            body: slice.map((r) => [r.m, r.revenue.toLocaleString(), r.orders, r.refunds.toLocaleString()]),
          },
        },
        {
          title: "Acquisition channels",
          summary: "Sessions and conversion rate by acquisition source for the selected window.",
          table: {
            head: ["Channel", "Sessions", "Conversion %"],
            body: CHANNEL.map((c) => [c.channel, c.sessions.toLocaleString(), `${c.conv.toFixed(1)}%`]),
          },
        },
      ],
    });
    toast.success("PDF report downloaded");
  }
  function exportCSV() {
    downloadCSV(`analytics-${months}m.csv`, slice);
    toast.success("CSV exported");
  }

  return (
    <div className="space-y-6 animate-float-up">
      <PageHeader
        title="Analytics Reports"
        description="Export polished PDF reports and raw CSV data with one click."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl bg-muted p-1">
              {(["3m", "6m", "12m"] as const).map((r) => (
                <button key={r} onClick={() => setRange(r)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-base ${range === r ? "bg-card shadow-soft" : "text-muted-foreground"}`}>
                  {r.toUpperCase()}
                </button>
              ))}
            </div>
            <button onClick={exportCSV} className="h-10 px-3 rounded-xl border border-border bg-card hover:bg-muted text-sm font-medium flex items-center gap-2 transition-base">
              <FileSpreadsheet className="h-4 w-4" /> CSV
            </button>
            <button onClick={exportPDF} className="h-10 px-4 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-semibold flex items-center gap-2 shadow-glow hover:opacity-95 transition-base">
              <Download className="h-4 w-4" /> Export PDF
            </button>
          </div>
        }
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Revenue", v: `$${(totalRev / 1000).toFixed(1)}k`, icon: TrendingUp, tone: "text-success" },
          { label: "Orders", v: totalOrders.toLocaleString(), icon: FileText, tone: "text-primary" },
          { label: "Avg. order", v: `$${aov.toFixed(0)}`, icon: Calendar, tone: "text-accent" },
          { label: "Refunds", v: `$${totalRefunds.toLocaleString()}`, icon: Download, tone: "text-destructive" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <s.icon className={`h-5 w-5 ${s.tone}`} />
            <div className="mt-3 text-2xl font-bold tabular-nums">{s.v}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      <div ref={dataRef} className="grid lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <h3 className="font-semibold">Revenue trend</h3>
          <p className="text-xs text-muted-foreground mb-3">Last {months} months</p>
          <div className="h-64">
            <ResponsiveContainer>
              <AreaChart data={slice}>
                <defs>
                  <linearGradient id="rg" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="oklch(var(--primary))" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="oklch(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="oklch(var(--border))" strokeDasharray="3 3" />
                <XAxis dataKey="m" stroke="oklch(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="oklch(var(--muted-foreground))" fontSize={11} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="oklch(var(--primary))" fill="url(#rg)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <h3 className="font-semibold">Orders vs refunds</h3>
          <p className="text-xs text-muted-foreground mb-3">Volume comparison</p>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={slice}>
                <CartesianGrid stroke="oklch(var(--border))" strokeDasharray="3 3" />
                <XAxis dataKey="m" stroke="oklch(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="oklch(var(--muted-foreground))" fontSize={11} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="orders" fill="oklch(var(--primary))" radius={[6, 6, 0, 0]} />
                <Bar dataKey="refunds" fill="oklch(var(--accent))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card shadow-card overflow-hidden">
        <div className="p-5 border-b border-border">
          <h3 className="font-semibold">Channel breakdown</h3>
          <p className="text-xs text-muted-foreground">Included in every exported report</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="text-left px-5 py-3">Channel</th>
                <th className="text-right px-5 py-3">Sessions</th>
                <th className="text-right px-5 py-3">Conversion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {CHANNEL.map((c) => (
                <tr key={c.channel} className="hover:bg-muted/30">
                  <td className="px-5 py-3 font-medium">{c.channel}</td>
                  <td className="px-5 py-3 text-right tabular-nums">{c.sessions.toLocaleString()}</td>
                  <td className="px-5 py-3 text-right tabular-nums">{c.conv.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
