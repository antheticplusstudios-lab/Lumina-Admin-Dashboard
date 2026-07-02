import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, PanelCard } from "@/components/dashboard/PanelCard";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
} from "recharts";
import { Globe2, Smartphone, Monitor, Tablet } from "lucide-react";

export const Route = createFileRoute("/_app/analytics")({
  head: () => ({ meta: [{ title: "Analytics — AntheticPlus Admin" }] }),
  component: AnalyticsPage,
});

const series = Array.from({ length: 30 }, (_, i) => ({
  d: `D${i + 1}`,
  sessions: 1200 + Math.round(Math.sin(i / 2.4) * 380 + i * 18 + Math.random() * 120),
  pageviews: 2400 + Math.round(Math.cos(i / 2.1) * 520 + i * 28 + Math.random() * 200),
}));

const goals = [
  { name: "Signups", value: 78, fill: "var(--color-chart-1)" },
  { name: "Purchases", value: 64, fill: "var(--color-chart-2)" },
  { name: "Newsletter", value: 92, fill: "var(--color-chart-4)" },
];

const countries = [
  { name: "United States", pct: 38, sessions: "12.4k" },
  { name: "Germany", pct: 22, sessions: "7.2k" },
  { name: "Japan", pct: 14, sessions: "4.6k" },
  { name: "Brazil", pct: 11, sessions: "3.6k" },
  { name: "India", pct: 9, sessions: "2.9k" },
  { name: "Canada", pct: 6, sessions: "1.9k" },
];

const devices = [
  { name: "Desktop", pct: 52, icon: Monitor },
  { name: "Mobile", pct: 38, icon: Smartphone },
  { name: "Tablet", pct: 10, icon: Tablet },
];

function AnalyticsPage() {
  return (
    <>
      <PageHeader
        title="Analytics"
        description="Track sessions, engagement and conversion across every channel."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <PanelCard className="lg:col-span-2" title="Sessions & Pageviews" subtitle="Last 30 days">
          <div className="h-[300px]">
            <ResponsiveContainer>
              <LineChart data={series} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="d" tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Line type="monotone" dataKey="sessions" stroke="var(--color-chart-1)" strokeWidth={2.5} dot={false} animationDuration={900} />
                <Line type="monotone" dataKey="pageviews" stroke="var(--color-chart-3)" strokeWidth={2.5} dot={false} animationDuration={1100} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </PanelCard>

        <PanelCard title="Goal Completion" subtitle="% of monthly target">
          <div className="h-[260px]">
            <ResponsiveContainer>
              <RadialBarChart innerRadius="30%" outerRadius="100%" data={goals} startAngle={90} endAngle={-270}>
                <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                <RadialBar background dataKey="value" cornerRadius={8} animationDuration={900} />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-1">
            {goals.map((g) => (
              <div key={g.name} className="flex items-center gap-2 text-xs">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: g.fill }} />
                <span className="flex-1 text-muted-foreground">{g.name}</span>
                <span className="font-semibold tabular-nums">{g.value}%</span>
              </div>
            ))}
          </div>
        </PanelCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PanelCard title="Top Countries" subtitle="Sessions by geography" actions={<Globe2 className="h-4 w-4 text-muted-foreground" />}>
          <div className="space-y-3">
            {countries.map((c, i) => (
              <div key={c.name} className="animate-float-up" style={{ animationDelay: `${i * 50}ms` }}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="font-medium">{c.name}</span>
                  <span className="text-muted-foreground tabular-nums">{c.sessions}</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-gradient-primary rounded-full transition-[width] duration-1000 ease-out"
                    style={{ width: `${c.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </PanelCard>

        <PanelCard title="Device Breakdown" subtitle="How users access your platform">
          <div className="grid grid-cols-3 gap-3">
            {devices.map((d) => {
              const Icon = d.icon;
              return (
                <div key={d.name} className="rounded-xl border border-border p-4 text-center hover:bg-muted/40 transition-base">
                  <div className="h-10 w-10 mx-auto rounded-xl bg-gradient-primary text-primary-foreground grid place-items-center mb-2">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="text-xs text-muted-foreground">{d.name}</div>
                  <div className="text-xl font-bold tracking-tight mt-0.5">{d.pct}%</div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 rounded-xl bg-muted/50 p-4">
            <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Engagement</div>
            <div className="mt-2 grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="text-lg font-bold tabular-nums">3m 42s</div>
                <div className="text-[11px] text-muted-foreground">Avg. session</div>
              </div>
              <div>
                <div className="text-lg font-bold tabular-nums">4.8</div>
                <div className="text-[11px] text-muted-foreground">Pages / visit</div>
              </div>
              <div>
                <div className="text-lg font-bold tabular-nums">28%</div>
                <div className="text-[11px] text-muted-foreground">Bounce rate</div>
              </div>
            </div>
          </div>
        </PanelCard>
      </div>
    </>
  );
}
