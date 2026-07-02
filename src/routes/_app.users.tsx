import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shield, ShieldOff, UserCog, Search, Loader2, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/dashboard/PanelCard";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/users")({ component: UsersPage });

type Row = {
  id: string;
  email: string | null;
  full_name: string | null;
  is_disabled: boolean;
  created_at: string;
  role: "admin" | "moderator" | "user";
};

function UsersPage() {
  const { isAdmin, user } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  async function load() {
    setLoading(true);
    const { data: profiles } = await supabase
      .from("profiles").select("*").order("created_at", { ascending: false });
    const { data: roles } = await supabase.from("user_roles").select("user_id, role");
    const merged: Row[] = (profiles ?? []).map((p: any) => {
      const r = roles?.find((x: any) => x.user_id === p.id);
      return { ...p, role: (r?.role ?? "user") as Row["role"] };
    });
    setRows(merged);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function setRole(uid: string, role: Row["role"]) {
    if (!isAdmin) return toast.error("Admins only");
    await supabase.from("user_roles").delete().eq("user_id", uid);
    const { error } = await supabase.from("user_roles").insert({ user_id: uid, role });
    if (error) return toast.error(error.message);
    toast.success(`Role updated to ${role}`);
    load();
  }
  async function toggleDisable(r: Row) {
    if (!isAdmin) return toast.error("Admins only");
    if (r.id === user?.id) return toast.error("You can't disable yourself");
    const { error } = await supabase.from("profiles").update({ is_disabled: !r.is_disabled }).eq("id", r.id);
    if (error) return toast.error(error.message);
    toast.success(r.is_disabled ? "User enabled" : "User disabled");
    load();
  }

  const filtered = rows.filter(r =>
    !q || (r.email ?? "").toLowerCase().includes(q.toLowerCase()) || (r.full_name ?? "").toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-float-up">
      <PageHeader title="Admin Users" description="Manage roles, access, and account status across your workspace." />
      {!isAdmin && (
        <div className="rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm">
          You are viewing as a non-admin. Role and status changes are disabled.
        </div>
      )}
      <div className="rounded-2xl border border-border bg-card shadow-card overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 p-4 border-b border-border">
          <div className="flex items-center gap-2 flex-1 min-w-[200px] h-10 px-3 rounded-xl bg-muted/60 border border-transparent focus-within:border-ring">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email…" className="flex-1 bg-transparent outline-none text-sm" />
          </div>
          <span className="text-xs text-muted-foreground">{filtered.length} of {rows.length}</span>
        </div>

        {loading ? (
          <div className="p-10 grid place-items-center text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="text-left px-4 py-3">User</th>
                  <th className="text-left px-4 py-3">Role</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Joined</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-muted/30 transition-base">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-gradient-primary text-primary-foreground grid place-items-center text-xs font-bold">
                          {(r.full_name ?? r.email ?? "?").slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium truncate">{r.full_name || "—"} {r.id === user?.id && <span className="ml-1 text-[10px] text-primary">(you)</span>}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1 truncate"><Mail className="h-3 w-3" />{r.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <select disabled={!isAdmin || r.id === user?.id} value={r.role}
                        onChange={(e) => setRole(r.id, e.target.value as Row["role"])}
                        className="h-8 rounded-lg border border-input bg-card px-2 text-xs disabled:opacity-60">
                        <option value="admin">Admin</option>
                        <option value="moderator">Moderator</option>
                        <option value="user">User</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md ${r.is_disabled ? "bg-destructive/15 text-destructive" : "bg-success/15 text-success"}`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {r.is_disabled ? "Disabled" : "Active"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-right">
                      <button disabled={!isAdmin || r.id === user?.id} onClick={() => toggleDisable(r)}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-border hover:bg-muted disabled:opacity-50 transition-base ${r.is_disabled ? "text-success" : "text-destructive"}`}>
                        {r.is_disabled ? <Shield className="h-3.5 w-3.5" /> : <ShieldOff className="h-3.5 w-3.5" />}
                        {r.is_disabled ? "Enable" : "Disable"}
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-10 text-muted-foreground">No users match your search</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {[
          { label: "Total users", v: rows.length, icon: UserCog },
          { label: "Admins", v: rows.filter(r => r.role === "admin").length, icon: Shield },
          { label: "Disabled", v: rows.filter(r => r.is_disabled).length, icon: ShieldOff },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <s.icon className="h-5 w-5 text-primary" />
            <div className="mt-3 text-2xl font-bold tabular-nums">{s.v}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
