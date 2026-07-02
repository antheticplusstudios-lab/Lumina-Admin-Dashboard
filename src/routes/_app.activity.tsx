import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Activity, LogIn, Edit3, Trash2, ShieldCheck, UserPlus, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/dashboard/PanelCard";

export const Route = createFileRoute("/_app/activity")({ component: ActivityPage });

const ICONS: Record<string, any> = {
  login: LogIn, signup: UserPlus, role_change: ShieldCheck,
  update: Edit3, delete: Trash2, default: Activity,
};

const DEMO = [
  { action: "login", detail: "Signed in from Chrome · macOS", t: "2 min ago" },
  { action: "role_change", detail: "Granted Moderator role to elena@acme.io", t: "1 hr ago" },
  { action: "update", detail: "Updated product 'Pro Plan' price", t: "3 hr ago" },
  { action: "delete", detail: "Deleted draft order #DRAFT-882", t: "Yesterday" },
  { action: "signup", detail: "New user marcus@field.co joined", t: "2 days ago" },
];

function ActivityPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("activity_log").select("*").order("created_at", { ascending: false }).limit(50);
      setRows(data ?? []);
      setLoading(false);
    })();
  }, []);

  const items = rows.length ? rows.map(r => ({ action: r.action, detail: r.detail, t: new Date(r.created_at).toLocaleString() })) : DEMO;

  return (
    <div className="space-y-6 animate-float-up">
      <PageHeader title="Activity log" description="A clear, auditable trail of important workspace events." />
      <div className="rounded-2xl border border-border bg-card shadow-card overflow-hidden">
        {loading ? (
          <div className="p-10 grid place-items-center text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /></div>
        ) : (
          <ul className="divide-y divide-border">
            {items.map((e, i) => {
              const Icon = ICONS[e.action] ?? ICONS.default;
              return (
                <li key={i} className="flex items-center gap-4 p-4 hover:bg-muted/30 transition-base">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium capitalize">{e.action.replace(/_/g, " ")}</div>
                    <div className="text-xs text-muted-foreground truncate">{e.detail}</div>
                  </div>
                  <div className="text-xs text-muted-foreground shrink-0">{e.t}</div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
