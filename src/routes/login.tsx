import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Sparkles, Mail, Lock, Loader2, ArrowRight, User as UserIcon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

type Search = { mode?: "signin" | "signup"; redirect?: string };

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    mode: s.mode === "signup" ? "signup" : "signin",
    redirect: typeof s.redirect === "string" ? s.redirect : "/",
  }),
  component: LoginPage,
});

function LoginPage() {
  const { mode, redirect } = useSearch({ from: "/login" });
  const isSignup = mode === "signup";
  const { signIn, signUp, user, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      const target = redirect && redirect !== "/login" ? redirect : "/";
      navigate({ to: target });
    }
  }, [loading, user, navigate, redirect]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = isSignup
      ? await signUp(email, password, name)
      : await signIn(email, password);
    setBusy(false);
    if (error) { toast.error(error); return; }
    toast.success(isSignup ? "Account created — welcome!" : "Welcome back");
    navigate({ to: redirect || "/" });
  }

  return (
    <div className="min-h-dvh flex bg-background bg-mesh">
      <div className="hidden lg:flex flex-col justify-between p-12 w-[46%] bg-gradient-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-30" />
        <div className="relative flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-white/15 backdrop-blur grid place-items-center">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold">AntheticPlus</div>
            <div className="text-[10px] uppercase tracking-[0.18em] opacity-80">Studios Admin</div>
          </div>
        </div>
        <div className="relative">
          <h1 className="text-4xl font-bold leading-tight">The admin dashboard your team actually wants to use.</h1>
          <p className="mt-4 text-white/85 max-w-md">
            Animated KPIs, real PDF/CSV exports, theme studio, role-based admin tools, and 12+ ready-to-customise pages.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4 max-w-md">
            {[
              ["12+", "Pages"], ["120fps", "Smooth"], ["A11y", "Ready"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-white/10 backdrop-blur p-3 text-center">
                <div className="text-lg font-bold">{k}</div>
                <div className="text-[10px] uppercase tracking-wider opacity-80">{v}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative text-xs opacity-70">© 2026 AntheticPlus Studios</div>
      </div>

      <div className="flex-1 flex items-start lg:items-center justify-center p-6 pt-16 lg:pt-6">
        <form onSubmit={onSubmit} className="w-full max-w-sm space-y-5 animate-float-up">
          <div className="lg:hidden flex items-center gap-2 justify-center">
            <div className="h-9 w-9 rounded-xl bg-gradient-primary grid place-items-center">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold">AntheticPlus Admin</span>
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              {isSignup ? "Create your admin account" : "Sign in to your workspace"}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {isSignup ? "The first account becomes the workspace admin." : "Enter your email and password to continue."}
            </p>
          </div>

          {isSignup && (
            <Field icon={UserIcon} label="Full name">
              <input required value={name} onChange={(e) => setName(e.target.value)}
                className="w-full bg-transparent outline-none text-sm" placeholder="Alex Park" />
            </Field>
          )}
          <Field icon={Mail} label="Email">
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent outline-none text-sm" placeholder="you@company.com" />
          </Field>
          <Field icon={Lock} label="Password">
            <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent outline-none text-sm" placeholder="••••••••" />
          </Field>

          <button type="submit" disabled={busy}
            className="w-full h-11 rounded-xl bg-gradient-primary text-primary-foreground font-semibold text-sm shadow-glow flex items-center justify-center gap-2 disabled:opacity-60 transition-base hover:opacity-95">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <>{isSignup ? "Create account" : "Sign in"} <ArrowRight className="h-4 w-4" /></>}
          </button>

          <p className="text-xs text-center text-muted-foreground">
            {isSignup ? "Already have an account? " : "No account yet? "}
            <Link to="/login" search={{ mode: isSignup ? "signin" : "signup", redirect }} className="text-primary font-medium hover:underline">
              {isSignup ? "Sign in" : "Create one"}
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

function Field({ icon: Icon, label, children }: { icon: React.ElementType; label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="mt-1.5 flex items-center gap-2 h-11 px-3 rounded-xl border border-input bg-card focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20 transition-base">
        <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
        {children}
      </div>
    </label>
  );
}
