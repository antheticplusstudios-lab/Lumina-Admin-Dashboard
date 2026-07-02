import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, PanelCard } from "@/components/dashboard/PanelCard";
import { Mail, MapPin } from "lucide-react";

export const Route = createFileRoute("/_app/customers")({
  head: () => ({ meta: [{ title: "Customers — AntheticPlus Admin" }] }),
  component: CustomersPage,
});

const CUSTOMERS = [
  { name: "Sophia Chen", email: "sophia@acme.io", location: "San Francisco, US", spent: 12480, orders: 24, tier: "VIP" },
  { name: "Marcus Field", email: "marcus@beam.co", location: "London, UK", spent: 5240, orders: 11, tier: "Pro" },
  { name: "Aiko Tanaka", email: "aiko@kibo.jp", location: "Tokyo, JP", spent: 18920, orders: 32, tier: "VIP" },
  { name: "David Okafor", email: "david@quark.io", location: "Lagos, NG", spent: 980, orders: 4, tier: "New" },
  { name: "Elena Rossi", email: "elena@vela.it", location: "Milan, IT", spent: 28410, orders: 41, tier: "VIP" },
  { name: "Jamal Wright", email: "jamal@orbit.dev", location: "Austin, US", spent: 3120, orders: 8, tier: "Pro" },
  { name: "Noor Hadid", email: "noor@hadid.studio", location: "Dubai, AE", spent: 7650, orders: 14, tier: "Pro" },
  { name: "Lucas Meyer", email: "lucas@meyer.de", location: "Berlin, DE", spent: 2240, orders: 6, tier: "New" },
];

const tierStyle: Record<string, string> = {
  VIP: "bg-gradient-accent text-accent-foreground",
  Pro: "bg-primary/15 text-primary",
  New: "bg-muted text-muted-foreground",
};

const initials = (n: string) => n.split(" ").map((p) => p[0]).slice(0, 2).join("");

function CustomersPage() {
  return (
    <>
      <PageHeader title="Customers" description="Build relationships with the people that power your business." />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {CUSTOMERS.map((c, i) => (
          <PanelCard
            key={c.email}
            className="animate-float-up hover:-translate-y-0.5 transition-base"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-11 w-11 rounded-xl bg-gradient-primary text-primary-foreground grid place-items-center font-bold shadow-soft shrink-0">
                  {initials(c.name)}
                </div>
                <div className="min-w-0">
                  <div className="font-semibold truncate">{c.name}</div>
                  <div className="text-[11px] text-muted-foreground flex items-center gap-1 truncate">
                    <Mail className="h-3 w-3 shrink-0" /> <span className="truncate">{c.email}</span>
                  </div>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${tierStyle[c.tier]}`}>{c.tier}</span>
            </div>
            <div className="mt-3 text-[11px] text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {c.location}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 pt-3 border-t border-border">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Spent</div>
                <div className="text-base font-bold tabular-nums">${c.spent.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Orders</div>
                <div className="text-base font-bold tabular-nums">{c.orders}</div>
              </div>
            </div>
            <i className="hidden" style={{ animationDelay: `${i * 40}ms` }} />
          </PanelCard>
        ))}
      </div>
    </>
  );
}
