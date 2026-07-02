import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type Role = "admin" | "moderator" | "user";

type AuthCtx = {
  user: User | null;
  session: Session | null;
  roles: Role[];
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) {
        // Defer role load so it runs after the state-change microtask completes
        setTimeout(() => loadRoles(s.user.id), 0);
      } else {
        setRoles([]);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) loadRoles(data.session.user.id);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function loadRoles(uid: string) {
    const { data } = await supabase.from("user_roles").select("role").eq("user_id", uid);
    setRoles((data ?? []).map((r) => r.role as Role));
  }

  // ─── Auth actions ──────────────────────────────────────────────────────────

  async function signIn(email: string, password: string): Promise<{ error: string | null }> {
    const { data: authData, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };

    const uid = authData.user?.id;
    if (!uid) return { error: "Authentication failed — please try again." };

    // Enforce is_disabled flag. We must check AFTER authentication because
    // the profiles table requires an authenticated session (RLS).
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_disabled")
      .eq("id", uid)
      .single();

    if (profile?.is_disabled) {
      await supabase.auth.signOut();
      return { error: "Your account has been disabled. Please contact an administrator." };
    }

    // Best-effort activity log write — do not await so it never blocks the UI
    supabase
      .from("activity_log")
      .insert({ user_id: uid, action: "login", detail: "Email/password sign-in" })
      .then(() => {});

    return { error: null };
  }

  async function signUp(
    email: string,
    password: string,
    fullName: string,
  ): Promise<{ error: string | null }> {
    const { data: authData, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: { full_name: fullName },
      },
    });
    if (error) return { error: error.message };

    // Log the sign-up (best-effort — only works when email confirmation is off
    // and the user is immediately authenticated)
    const uid = authData.user?.id;
    if (uid) {
      supabase
        .from("activity_log")
        .insert({ user_id: uid, action: "signup", detail: `New account: ${email}` })
        .then(() => {});
    }

    return { error: null };
  }

  async function signOut(): Promise<void> {
    await supabase.auth.signOut();
  }

  // ──────────────────────────────────────────────────────────────────────────

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        roles,
        isAdmin: roles.includes("admin"),
        loading,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
