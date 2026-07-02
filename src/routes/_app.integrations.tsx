import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plug, Check, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/dashboard/PanelCard";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/integrations")({ component: IntegrationsPage });

const APPS = [
  { id: "stripe", name: "Stripe", desc: "Accept payments & manage subscriptions", color: "from-indigo-500 to-violet-600" },
  { id: "slack", name: "Slack", desc: "Get order alerts in your team channel", color: "from-pink-500 to-rose-600" },
  { id: "ga", name: "Google Analytics", desc: "Sync acquisition and behaviour data", color: "from-amber-500 to-orange-600" },
  { id: "sendgrid", name: "SendGrid", desc: "Transactional email at scale", color: "from-sky-500 to-cyan-600" },
  { id: "hubspot", name: "HubSpot", desc: "Push customers into your CRM", color: "from-orange-500 to-red-600" },
  { id: "zapier", name: "Zapier", desc: "Connect 5,000+ apps in clicks", color: "from-orange-400 to-amber-500" },
  { id: "shopify", name: "Shopify", desc: "Mirror products and orders", color: "from-emerald-500 to-green-600" },
  { id: "intercom", name: "Intercom", desc: "Customer messaging & support", color: "from-blue-500 to-indigo-600" },
];

function IntegrationsPage() {
  const [connected, setConnected] = useState<Record<string, boolean>>({ stripe: true, ga: true });
  function toggle(id: string) {
    setConnected((c) => {
      const next = { ...c, [id]: !c[id] };
      toast.success(next[id] ? `${APPS.find(a => a.id === id)?.name} connected` : `${APPS.find(a => a.id === id)?.name} disconnected`);
      return next;
    });
  }
  return (
    <div className="space-y-6 animate-float-up">
      <PageHeader title="Integrations" description="Connect AntheticPlus Admin to the tools your team already loves." />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {APPS.map((a) => (
          <div key={a.id} className="rounded-2xl border border-border bg-card p-5 shadow-card flex flex-col">
            <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${a.color} text-white grid place-items-center shadow-soft`}>
              <Plug className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-semibold">{a.name}</h3>
            <p className="text-xs text-muted-foreground flex-1 mt-1">{a.desc}</p>
            <div className="mt-4 flex items-center gap-2">
              <button onClick={() => toggle(a.id)}
                className={`flex-1 h-9 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-base ${connected[a.id] ? "bg-success/15 text-success border border-success/30" : "bg-primary text-primary-foreground hover:opacity-90"}`}>
                {connected[a.id] ? <><Check className="h-3.5 w-3.5" /> Connected</> : "Connect"}
              </button>
              <button className="h-9 w-9 grid place-items-center rounded-lg border border-border hover:bg-muted" title="Docs">
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
