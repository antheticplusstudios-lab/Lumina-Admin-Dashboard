import { createFileRoute, Link } from "@tanstack/react-router";
import {
  DollarSign,
  ShoppingBag,
  Users,
  Activity,
  ArrowUpRight,
  Download,
  Plus,
  BarChart2,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { StatCard } from "@/components/dashboard/StatCard";
import { PanelCard, PageHeader } from "@/components/dashboard/PanelCard";
import { useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";

export const Route = createFileRoute("/_app/")({
  component: DashboardPage,
});

const ALL_REVENUE = [
  { m: "Jan", revenue: 18400, orders: 240 },
  { m: "Feb", revenue: 22100, orders: 290 },
  { m: "Mar", revenue: 19800, orders: 265 },
  { m: "Apr", revenue: 27600, orders: 340 },
  { m: "May", revenue: 31200, orders: 410 },
  { m: "Jun", revenue: 29800, orders: 395 },
  { m: "Jul", revenue: 36400, orders: 470 },
  { m: "Aug", revenue: 42100, orders: 540 },
  { m: "Sep", revenue: 39700, orders: 510 },
  { m: "Oct", revenue: 46200, orders: 590 },
  { m: "Nov", revenue: 51800, orders: 650 },
  { m: "Dec", revenue: 58400, orders: 720 },
];

const PERIOD_MAP: Record<string, number> = {
  "Last 12 months": 12,
  "Last 6 months": 6,
  "Last 3 months": 3,
};

const channelData = [
  { name: "Direct", value: 38, color: "var(--color-chart-1)" },
  { name: "Organic", value: 27, color: "var(--color-chart-2)" },
  { name: "Social", value: 19, color: "var(--color-chart-3)" },
  { name: "Referral", value: 16, color: "var(--color-chart-4)" },
];

const trafficData = [
  { d: "Mon", a: 320, b: 210 },
  { d: "Tue", a: 410, b: 260 },
  { d: "Wed", a: 380, b: 290 },
  { d: "Thu", a: 520, b: 340 },
  { d: "Fri", a: 610, b: 410 },
  { d: "Sat", a: 480, b: 380 },
  { d: "Sun", a: 420, b: 320 },
];

const recentOrders = [
  { id: "#A2-9821", customer: "Sophia Chen", product: "Pro License × 3", amount: "$1,290", status: "Paid" },
  { id: "#A2-9820", customer: "Marcus Field", product: "Team Plan", amount: "$480", status: "Pending" },
  { id: "#A2-9819", customer: "Aiko Tanaka", product: "Studio Suite", amount: "$2,150", status: "Paid" },
  { id: "#A2-9818", customer: "David Okafor", product: "Starter Pack", amount: "$129", status: "Refunded" },
  { id: "#A2-9817", customer: "Elena Rossi", product: "Enterprise Add-on", amount: "$3,840", status: "Paid" },
];

const statusStyle: Record<string, string> = {
  Paid: "bg-success/10 text-success",
  Pending: "bg-warning/15 text-warning-foreground",
  Refunded: "bg-destructive/10 text-destructive",
};

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg bg-popover border border-border shadow-card px-3 py-2 text-xs">
      <div className="font-semibold mb-1">{label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          <span className="text-muted-foreground">{p.name}:</span>
          <span className="font-semibold tabular-nums">
            {typeof p.value === "number" ? p.value.toLocaleString() : p.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function DashboardPage() {
  const [period, setPeriod] = useState("Last 12 months");
  const [showNewReport, setShowNewReport] = useState(false);
  const [reportName, setReportName] = useState("");
  const [exporting, setExporting] = useState(false);
  const chartsRef = useRef<HTMLDivElement>(null);

  const revenueData = ALL_REVENUE.slice(-PERIOD_MAP[period]);

  const handleExport = useCallback(() => {
    const csv = ["Month,Revenue,Orders", ...revenueData.map((r) => `${r.m},${r.revenue},${r.orders}`)].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `antheticplus-report-${period.replace(/\s+/g, "-").toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported", { description: "Downloaded to your device." });
  }, [revenueData, period]);

  const handleExportPDF = useCallback(async () => {
    if (!chartsRef.current) return;
    setExporting(true);
    try {
      const totalRevenue = revenueData.reduce((s, r) => s + r.revenue, 0);
      const totalOrders = revenueData.reduce((s, r) => s + r.orders, 0);
      const aov = totalRevenue / Math.max(1, totalOrders);

      const canvas = await html2canvas(chartsRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pageW = pdf.internal.pageSize.getWidth();

      // Branded header
      pdf.setFillColor(20, 28, 45);
      pdf.rect(0, 0, pageW, 26, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFont("helvetica", "bold").setFontSize(14);
      pdf.text("AntheticPlus Studios — Dashboard Report", 12, 12);
      pdf.setFont("helvetica", "normal").setFontSize(9);
      pdf.text(`${period} · Generated ${new Date().toLocaleString()}`, 12, 19);

      // Summary block
      pdf.setTextColor(30, 30, 30);
      pdf.setFont("helvetica", "bold").setFontSize(11);
      pdf.text("Executive summary", 12, 36);
      pdf.setFont("helvetica", "normal").setFontSize(9);
      const summary = `Total revenue of $${totalRevenue.toLocaleString()} across ${totalOrders.toLocaleString()} orders (AOV $${aov.toFixed(2)}).`;
      const lines = pdf.splitTextToSize(summary, pageW - 24);
      pdf.text(lines, 12, 42);

      // Chart image
      const imgW = pageW - 24;
      const imgH = (canvas.height * imgW) / canvas.width;
      let y = 42 + lines.length * 4 + 6;
      const pageH = pdf.internal.pageSize.getHeight();
      if (y + imgH > pageH - 10) {
        pdf.addPage();
        y = 12;
      }
      pdf.addImage(imgData, "PNG", 12, y, imgW, imgH);

      pdf.save(`antheticplus-dashboard-${period.replace(/\s+/g, "-").toLowerCase()}.pdf`);
      toast.success("PDF exported", { description: "Charts + summary downloaded." });
    } catch (err) {
      console.error(err);
      toast.error("Failed to export PDF");
    } finally {
      setExporting(false);
    }
  }, [revenueData, period]);

  const handleCreateReport = () => {
    if (!reportName.trim()) return;
    setShowNewReport(false);
    toast.success(`Report "${reportName}" created`, {
      description: "Your new report is ready in the Analytics section.",
    });
    setReportName("");
  };

  return (
    <>
      <PageHeader
        title="Welcome back, Alex"
        description="Here's what's happening across your business today."
        actions={
          <>
            <button
              onClick={handleExport}
              aria-label="Export dashboard data as CSV"
              className="hidden sm:inline-flex items-center gap-2 h-10 px-3.5 rounded-xl border border-border bg-card text-sm font-medium hover:bg-muted transition-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Download className="h-4 w-4" aria-hidden="true" /> CSV
            </button>
            <button
              onClick={handleExportPDF}
              disabled={exporting}
              aria-label="Export dashboard charts and summary as PDF"
              className="inline-flex items-center gap-2 h-10 px-3.5 rounded-xl border border-border bg-card text-sm font-medium hover:bg-muted transition-base disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Download className="h-4 w-4" aria-hidden="true" /> {exporting ? "Exporting…" : "Export PDF"}
            </button>
            <button
              onClick={() => setShowNewReport(true)}
              aria-label="Create a new report"
              className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-semibold shadow-glow hover:opacity-95 transition-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="h-4 w-4" aria-hidden="true" /> New Report
            </button>
          </>
        }
      />


      {/* New Report Modal */}
      {showNewReport && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && setShowNewReport(false)}
        >
          <div className="bg-card rounded-2xl border border-border shadow-card w-full max-w-md p-6 animate-float-up">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-gradient-primary text-primary-foreground grid place-items-center">
                <BarChart2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-semibold">Create New Report</h2>
                <p className="text-xs text-muted-foreground">Name your custom analytics report</p>
              </div>
            </div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
              Report name
            </label>
            <input
              autoFocus
              value={reportName}
              onChange={(e) => setReportName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreateReport()}
              placeholder="e.g. Q3 Revenue Breakdown"
              className="w-full h-10 px-3 rounded-lg bg-muted/50 border border-transparent focus:bg-card focus:border-ring outline-none text-sm transition-base"
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setShowNewReport(false)}
                className="h-10 px-4 rounded-xl border border-border bg-card text-sm font-medium hover:bg-muted transition-base"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateReport}
                disabled={!reportName.trim()}
                className="h-10 px-4 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-semibold shadow-glow hover:opacity-95 transition-base disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Create Report
              </button>
            </div>
          </div>
        </div>
      )}

      <div ref={chartsRef}>
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">

        <StatCard label="Total Revenue" numericValue={428390} prefix="$" delta={12.4} icon={DollarSign}
          spark={[10, 14, 12, 18, 16, 22, 28, 26, 32, 38]} delay={0} />
        <StatCard label="New Orders" numericValue={1284} delta={8.1} icon={ShoppingBag}
          spark={[20, 18, 24, 22, 28, 30, 26, 34, 32, 40]} delay={60} />
        <StatCard label="Active Customers" numericValue={9482} delta={4.7} icon={Users}
          spark={[12, 16, 14, 18, 22, 20, 24, 28, 30, 34]} delay={120} />
        <StatCard label="Conversion Rate" numericValue={5.82} suffix="%" delta={-1.2} icon={Activity}
          spark={[30, 28, 32, 30, 26, 28, 24, 26, 22, 24]} delay={180} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <PanelCard
          className="lg:col-span-2"
          title="Revenue Overview"
          subtitle={`Monthly performance · ${period}`}
          actions={
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="text-xs h-8 px-2.5 rounded-lg border border-border bg-card outline-none focus:ring-2 focus:ring-ring cursor-pointer"
            >
              {Object.keys(PERIOD_MAP).map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          }
        >
          <div className="h-[280px] w-full">
            <ResponsiveContainer>
              <AreaChart data={revenueData} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="ord" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-chart-2)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--color-chart-2)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="m" tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="var(--color-chart-1)" strokeWidth={2.5} fill="url(#rev)" animationDuration={600} />
                <Area type="monotone" dataKey="orders" name="Orders" stroke="var(--color-chart-2)" strokeWidth={2} fill="url(#ord)" animationDuration={800} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </PanelCard>

        <PanelCard title="Traffic Sources" subtitle="Where customers come from">
          <div className="h-[220px] w-full">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={channelData} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={3}
                  stroke="var(--color-card)" strokeWidth={3} animationDuration={900}>
                  {channelData.map((c) => <Cell key={c.name} fill={c.color} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {channelData.map((c) => (
              <div key={c.name} className="flex items-center gap-2 text-xs">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
                <span className="text-muted-foreground flex-1 truncate">{c.name}</span>
                <span className="font-semibold tabular-nums">{c.value}%</span>
              </div>
            ))}
          </div>
        </PanelCard>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <PanelCard
          className="lg:col-span-2"
          title="Recent Orders"
          subtitle="Latest transactions across your store"
          actions={
            <Link
              to="/orders"
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              View all <ArrowUpRight className="h-3 w-3" />
            </Link>
          }
        >
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-sm min-w-[560px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground border-b border-border">
                  <th className="font-semibold py-2.5">Order</th>
                  <th className="font-semibold py-2.5">Customer</th>
                  <th className="font-semibold py-2.5">Product</th>
                  <th className="font-semibold py-2.5 text-right">Amount</th>
                  <th className="font-semibold py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o, i) => (
                  <tr
                    key={o.id}
                    className="border-b border-border/60 last:border-0 hover:bg-muted/40 transition-base animate-float-up cursor-pointer"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <td className="py-3 font-mono text-xs">{o.id}</td>
                    <td className="py-3 font-medium">{o.customer}</td>
                    <td className="py-3 text-muted-foreground">{o.product}</td>
                    <td className="py-3 text-right font-semibold tabular-nums">{o.amount}</td>
                    <td className="py-3 text-right">
                      <span className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold ${statusStyle[o.status]}`}>
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PanelCard>

        <PanelCard title="Weekly Visitors" subtitle="New vs returning">
          <div className="h-[260px] w-full">
            <ResponsiveContainer>
              <BarChart data={trafficData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="d" tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "var(--color-muted)", opacity: 0.4 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
                <Bar dataKey="a" name="New" fill="var(--color-chart-1)" radius={[6, 6, 0, 0]} animationDuration={800} />
                <Bar dataKey="b" name="Returning" fill="var(--color-chart-2)" radius={[6, 6, 0, 0]} animationDuration={1000} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </PanelCard>
      </div>
      </div>
    </>

  );
}
