import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, ChevronDown, LifeBuoy, Mail, MessageSquare, Rocket } from "lucide-react";
import { PageHeader } from "@/components/dashboard/PanelCard";

export const Route = createFileRoute("/_app/help")({ component: HelpPage });

const FAQ = [
  { q: "How do I change the primary colour and fonts?", a: "Open the floating palette button in the bottom-right corner. Pick a colour, font, and radius — changes apply instantly and persist locally." },
  { q: "How do I add a new dashboard page?", a: "Create src/routes/_app.<name>.tsx and export a route via createFileRoute. Add a nav item in src/components/dashboard/Sidebar.tsx — TanStack Router auto-generates the route tree." },
  { q: "How do I connect real data?", a: "Replace the static arrays in each route with TanStack Query hooks using the Supabase client at @/integrations/supabase/client. The QueryClient is already wired up." },
  { q: "How do exports work?", a: "Reports → Export PDF builds a styled multi-section PDF via jsPDF + autoTable. CSV uses a built-in encoder. Both run fully client-side — no servers required." },
  { q: "Who becomes admin first?", a: "The first user to sign up is automatically granted the admin role. Subsequent sign-ups are 'user' until promoted from the Admin Users page." },
];

const CHANNELS = [
  { icon: Mail, label: "Email support", value: "support@antheticplus.studio" },
  { icon: MessageSquare, label: "Community Discord", value: "discord.gg/antheticplus" },
  { icon: BookOpen, label: "Full documentation", value: "docs.antheticplus.studio" },
];

function HelpPage() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-6 animate-float-up">
      <PageHeader title="Help & resources" description="Everything you need to launch, customise, and ship faster." />

      <div className="grid lg:grid-cols-3 gap-4">
        {[
          { icon: Rocket, title: "Quick start", body: "Install, run dev, and explore all 12+ pages in under 2 minutes." },
          { icon: BookOpen, title: "Customisation", body: "Re-skin colours, fonts, radius and charts in seconds." },
          { icon: LifeBuoy, title: "Lifetime support", body: "Priority email + Discord access included with every licence." },
        ].map((c) => (
          <div key={c.title} className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary grid place-items-center"><c.icon className="h-5 w-5" /></div>
            <h3 className="mt-3 font-semibold">{c.title}</h3>
            <p className="text-xs text-muted-foreground mt-1">{c.body}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card shadow-card overflow-hidden">
          <div className="p-5 border-b border-border"><h3 className="font-semibold">Frequently asked questions</h3></div>
          <ul className="divide-y divide-border">
            {FAQ.map((f, i) => (
              <li key={i}>
                <button onClick={() => setOpen(open === i ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-muted/30 transition-base">
                  <span className="text-sm font-medium">{f.q}</span>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open === i ? "rotate-180" : ""}`} />
                </button>
                {open === i && <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed">{f.a}</div>}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card space-y-4">
          <h3 className="font-semibold">Contact channels</h3>
          {CHANNELS.map((c) => (
            <div key={c.label} className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-muted grid place-items-center"><c.icon className="h-4 w-4 text-primary" /></div>
              <div className="min-w-0">
                <div className="text-xs text-muted-foreground">{c.label}</div>
                <div className="text-sm font-medium truncate">{c.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
