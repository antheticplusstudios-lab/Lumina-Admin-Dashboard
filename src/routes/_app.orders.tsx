import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, PanelCard } from "@/components/dashboard/PanelCard";
import { Search, Filter, MoreHorizontal, Eye, CheckCircle, RefreshCw, XCircle, X, Download } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/orders")({
  component: OrdersPage,
});

type Order = {
  id: string;
  customer: string;
  email: string;
  date: string;
  amount: number;
  status: "Paid" | "Pending" | "Refunded" | "Cancelled";
  method: string;
};

const INITIAL_ORDERS: Order[] = [
  { id: "#A2-9821", customer: "Sophia Chen", email: "sophia@acme.io", date: "Jun 27, 2026", amount: 1290, status: "Paid", method: "Visa •• 4242" },
  { id: "#A2-9820", customer: "Marcus Field", email: "marcus@beam.co", date: "Jun 27, 2026", amount: 480, status: "Pending", method: "Bank transfer" },
  { id: "#A2-9819", customer: "Aiko Tanaka", email: "aiko@kibo.jp", date: "Jun 26, 2026", amount: 2150, status: "Paid", method: "Amex •• 1003" },
  { id: "#A2-9818", customer: "David Okafor", email: "david@quark.io", date: "Jun 26, 2026", amount: 129, status: "Refunded", method: "PayPal" },
  { id: "#A2-9817", customer: "Elena Rossi", email: "elena@vela.it", date: "Jun 25, 2026", amount: 3840, status: "Paid", method: "Wire" },
  { id: "#A2-9816", customer: "Jamal Wright", email: "jamal@orbit.dev", date: "Jun 25, 2026", amount: 760, status: "Paid", method: "Visa •• 8821" },
  { id: "#A2-9815", customer: "Noor Hadid", email: "noor@hadid.studio", date: "Jun 24, 2026", amount: 1980, status: "Pending", method: "Stripe" },
  { id: "#A2-9814", customer: "Lucas Meyer", email: "lucas@meyer.de", date: "Jun 24, 2026", amount: 540, status: "Paid", method: "Visa •• 5511" },
];

const statusStyle: Record<string, string> = {
  Paid: "bg-success/10 text-success",
  Pending: "bg-warning/15 text-warning-foreground",
  Refunded: "bg-destructive/10 text-destructive",
  Cancelled: "bg-muted text-muted-foreground",
};

// ─── Row actions dropdown ──────────────────────────────────────────────────────
function RowMenu({
  order,
  onView,
  onMarkPaid,
  onRefund,
  onCancel,
}: {
  order: Order;
  onView: () => void;
  onMarkPaid: () => void;
  onRefund: () => void;
  onCancel: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const actions = [
    { icon: Eye, label: "View details", fn: onView, show: true },
    { icon: CheckCircle, label: "Mark as paid", fn: onMarkPaid, show: order.status === "Pending" },
    { icon: RefreshCw, label: "Issue refund", fn: onRefund, show: order.status === "Paid" },
    { icon: XCircle, label: "Cancel order", fn: onCancel, show: order.status === "Pending", danger: true },
  ].filter((a) => a.show);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="h-7 w-7 grid place-items-center rounded-md hover:bg-muted transition-base"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 w-44 rounded-xl bg-card border border-border shadow-card overflow-hidden z-20 animate-float-up">
          {actions.map((a) => (
            <button
              key={a.label}
              onClick={() => { setOpen(false); a.fn(); }}
              className={`flex items-center gap-2.5 w-full px-3 py-2.5 text-xs font-medium hover:bg-muted transition-base ${
                a.danger ? "text-destructive" : ""
              }`}
            >
              <a.icon className="h-3.5 w-3.5" />
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Order detail modal ────────────────────────────────────────────────────────
function OrderDetailModal({ order, onClose }: { order: Order; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-card rounded-2xl border border-border shadow-card w-full max-w-md animate-float-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <h2 className="font-semibold">Order {order.id}</h2>
            <p className="text-xs text-muted-foreground">{order.date}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${statusStyle[order.status]}`}>
              {order.status}
            </span>
            <button onClick={onClose} className="h-8 w-8 grid place-items-center rounded-lg hover:bg-muted transition-base">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="px-6 py-5 space-y-4">
          {[
            { label: "Customer", value: order.customer },
            { label: "Email", value: order.email },
            { label: "Payment method", value: order.method },
            { label: "Order date", value: order.date },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{label}</span>
              <span className="font-medium">{value}</span>
            </div>
          ))}
          <div className="flex items-center justify-between text-sm pt-2 border-t border-border">
            <span className="font-semibold">Total amount</span>
            <span className="text-xl font-bold tabular-nums">${order.amount.toLocaleString()}</span>
          </div>
        </div>
        <div className="flex gap-2 px-6 pb-5">
          <button
            onClick={() => { toast.success(`Invoice for ${order.id} downloaded`); onClose(); }}
            className="flex-1 inline-flex items-center justify-center gap-2 h-10 rounded-xl border border-border bg-card text-sm font-medium hover:bg-muted transition-base"
          >
            <Download className="h-4 w-4" /> Download invoice
          </button>
          <button
            onClick={onClose}
            className="h-10 px-4 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-semibold shadow-glow hover:opacity-95 transition-base"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<string>("All");
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<"date" | "amount">("date");

  const sorted = [...orders].sort((a, b) =>
    sortBy === "amount" ? b.amount - a.amount : 0,
  );

  const list = sorted.filter(
    (o) =>
      (filter === "All" || o.status === filter) &&
      (o.customer.toLowerCase().includes(q.toLowerCase()) ||
        o.id.toLowerCase().includes(q.toLowerCase()) ||
        o.email.toLowerCase().includes(q.toLowerCase())),
  );

  const updateStatus = (id: string, status: Order["status"]) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    toast.success(`Order ${id} updated to ${status}`);
  };

  const exportCSV = () => {
    const csv = [
      "Order,Customer,Email,Date,Method,Amount,Status",
      ...list.map((o) => `${o.id},${o.customer},${o.email},${o.date},${o.method},${o.amount},${o.status}`),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "orders-export.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Orders exported", { description: `${list.length} orders downloaded as CSV.` });
  };

  return (
    <>
      <PageHeader title="Orders" description="Manage transactions, refunds and fulfillment." />

      <PanelCard
        title={`${list.length} order${list.length !== 1 ? "s" : ""}`}
        subtitle="Latest first"
        actions={
          <>
            <div className="hidden sm:flex items-center gap-2 h-9 px-3 rounded-lg bg-muted/60 border border-transparent focus-within:border-ring transition-base">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search…"
                className="bg-transparent outline-none text-sm w-44"
              />
            </div>
            <div className="relative">
              <button
                onClick={() => setShowFilters((o) => !o)}
                className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg border text-sm transition-base ${
                  showFilters || sortBy !== "date"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card hover:bg-muted"
                }`}
              >
                <Filter className="h-4 w-4" /> Filters
              </button>
              {showFilters && (
                <div className="absolute right-0 top-full mt-1 w-48 rounded-xl bg-card border border-border shadow-card p-3 z-10 animate-float-up">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">Sort by</p>
                  {[
                    { key: "date", label: "Date (newest)" },
                    { key: "amount", label: "Amount (highest)" },
                  ].map((s) => (
                    <button
                      key={s.key}
                      onClick={() => { setSortBy(s.key as "date" | "amount"); setShowFilters(false); }}
                      className={`w-full text-left text-xs px-2 py-1.5 rounded-lg transition-base ${
                        sortBy === s.key ? "bg-primary/10 text-primary font-semibold" : "hover:bg-muted"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={exportCSV}
              className="inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-border bg-card text-sm hover:bg-muted transition-base"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </>
        }
      >
        {/* Status tabs */}
        <div className="flex flex-wrap gap-2 mb-3">
          {["All", "Paid", "Pending", "Refunded", "Cancelled"].map((s) => {
            const count = s === "All" ? orders.length : orders.filter((o) => o.status === s).length;
            return (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`px-3 h-8 rounded-lg text-xs font-semibold transition-base flex items-center gap-1.5 ${
                  filter === s
                    ? "bg-primary text-primary-foreground shadow-soft"
                    : "bg-muted text-muted-foreground hover:bg-muted/70"
                }`}
              >
                {s}
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    filter === s ? "bg-white/20" : "bg-background/60"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-sm min-w-[820px]">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground border-b border-border">
                <th className="font-semibold py-2.5">Order</th>
                <th className="font-semibold py-2.5">Customer</th>
                <th className="font-semibold py-2.5">Date</th>
                <th className="font-semibold py-2.5">Method</th>
                <th className="font-semibold py-2.5 text-right">Amount</th>
                <th className="font-semibold py-2.5 text-right">Status</th>
                <th className="font-semibold py-2.5 w-10" />
              </tr>
            </thead>
            <tbody>
              {list.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                    No orders match your search
                  </td>
                </tr>
              )}
              {list.map((o, i) => (
                <tr
                  key={o.id}
                  className="border-b border-border/60 last:border-0 hover:bg-muted/40 transition-base animate-float-up"
                  style={{ animationDelay: `${i * 30}ms` }}
                >
                  <td className="py-3 font-mono text-xs">{o.id}</td>
                  <td className="py-3">
                    <div className="font-medium">{o.customer}</div>
                    <div className="text-[11px] text-muted-foreground">{o.email}</div>
                  </td>
                  <td className="py-3 text-muted-foreground">{o.date}</td>
                  <td className="py-3 text-muted-foreground">{o.method}</td>
                  <td className="py-3 text-right font-semibold tabular-nums">
                    ${o.amount.toLocaleString()}
                  </td>
                  <td className="py-3 text-right">
                    <span className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold ${statusStyle[o.status]}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <RowMenu
                      order={o}
                      onView={() => setViewOrder(o)}
                      onMarkPaid={() => updateStatus(o.id, "Paid")}
                      onRefund={() => updateStatus(o.id, "Refunded")}
                      onCancel={() => updateStatus(o.id, "Cancelled")}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PanelCard>

      {viewOrder && (
        <OrderDetailModal order={viewOrder} onClose={() => setViewOrder(null)} />
      )}
    </>
  );
}
