import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, PanelCard } from "@/components/dashboard/PanelCard";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { Camera, Shield, Bell, Globe } from "lucide-react";

export const Route = createFileRoute("/_app/settings")({
  component: SettingsPage,
});

// ─── Types ────────────────────────────────────────────────────────────────────
type ProfileData = {
  name: string;
  email: string;
  company: string;
  role: string;
  country: string;
  timezone: string;
};

type PrefsData = {
  notifyEmail: boolean;
  notifyPush: boolean;
  weekly: boolean;
  twofa: boolean;
};

const DEFAULT_PROFILE: ProfileData = {
  name: "Alex Park",
  email: "alex@antheticplus.studio",
  company: "AntheticPlus Studios",
  role: "Administrator",
  country: "United States",
  timezone: "GMT-08:00 — Pacific",
};

const DEFAULT_PREFS: PrefsData = {
  notifyEmail: true,
  notifyPush: false,
  weekly: true,
  twofa: true,
};

// ─── Toggle ───────────────────────────────────────────────────────────────────
function Toggle({
  on,
  onChange,
  label,
  desc,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
  desc: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-border last:border-0">
      <div className="min-w-0">
        <div className="font-medium text-sm">{label}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
      </div>
      <button
        onClick={() => onChange(!on)}
        className={`relative h-6 w-11 rounded-full transition-base shrink-0 ${on ? "bg-primary" : "bg-muted"}`}
        aria-pressed={on}
        role="switch"
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-soft transition-transform duration-200 ${
            on ? "translate-x-5" : ""
          }`}
        />
      </button>
    </div>
  );
}

// ─── Field ────────────────────────────────────────────────────────────────────
function Field({
  label,
  value,
  onChange,
  type = "text",
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="mt-1.5 w-full h-10 px-3 rounded-lg bg-muted/50 border border-transparent focus:bg-card focus:border-ring outline-none text-sm transition-base disabled:opacity-50 disabled:cursor-not-allowed"
      />
    </label>
  );
}

// ─── Danger Zone ─────────────────────────────────────────────────────────────
function DangerAction({
  label,
  desc,
  buttonLabel,
  onClick,
}: {
  label: string;
  desc: string;
  buttonLabel: string;
  onClick: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-border last:border-0">
      <div>
        <div className="font-medium text-sm">{label}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
      </div>
      <button
        onClick={onClick}
        className="h-8 px-3 rounded-lg border border-destructive/40 text-destructive text-xs font-semibold hover:bg-destructive/10 transition-base shrink-0"
      >
        {buttonLabel}
      </button>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
function SettingsPage() {
  const [profile, setProfile] = useState<ProfileData>(DEFAULT_PROFILE);
  const [savedProfile, setSavedProfile] = useState<ProfileData>(DEFAULT_PROFILE);
  const [prefs, setPrefs] = useState<PrefsData>(DEFAULT_PREFS);
  const [activeTab, setActiveTab] = useState<"profile" | "security" | "notifications" | "workspace">("profile");
  const [isSaving, setIsSaving] = useState(false);
  const avatarRef = useRef<HTMLInputElement>(null);

  const isDirty = JSON.stringify(profile) !== JSON.stringify(savedProfile);

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 600)); // simulate save
    setSavedProfile({ ...profile });
    setIsSaving(false);
    toast.success("Settings saved", {
      description: "Your profile information has been updated.",
    });
  };

  const handleCancel = () => {
    setProfile({ ...savedProfile });
    toast.info("Changes discarded");
  };

  const setField = (k: keyof ProfileData) => (v: string) =>
    setProfile((p) => ({ ...p, [k]: v }));

  const setPref = (k: keyof PrefsData) => (v: boolean) => {
    setPrefs((p) => ({ ...p, [k]: v }));
    toast.success(`${v ? "Enabled" : "Disabled"}: ${k.replace(/([A-Z])/g, " $1").toLowerCase()}`);
  };

  const TABS = [
    { key: "profile", label: "Profile", icon: Globe },
    { key: "notifications", label: "Notifications", icon: Bell },
    { key: "security", label: "Security", icon: Shield },
  ] as const;

  return (
    <>
      <PageHeader title="Settings" description="Profile, security and workspace preferences." />

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-muted/50 p-1 rounded-xl w-fit">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`inline-flex items-center gap-2 px-4 h-9 rounded-lg text-sm font-medium transition-base ${
              activeTab === key
                ? "bg-card shadow-soft text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {activeTab === "profile" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Profile form */}
          <PanelCard
            className="lg:col-span-2"
            title="Profile"
            subtitle="This information appears on your invoices and receipts."
          >
            {/* Avatar */}
            <div className="flex items-center gap-4 mb-6 pb-5 border-b border-border">
              <div className="relative">
                <div className="h-16 w-16 rounded-2xl bg-gradient-primary text-primary-foreground grid place-items-center text-xl font-bold shadow-glow">
                  AP
                </div>
                <button
                  onClick={() => avatarRef.current?.click()}
                  className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-card border border-border shadow-soft grid place-items-center hover:bg-muted transition-base"
                  title="Change avatar"
                >
                  <Camera className="h-3 w-3" />
                </button>
                <input ref={avatarRef} type="file" accept="image/*" className="hidden"
                  onChange={() => toast.info("Avatar upload coming soon", { description: "Connect a storage provider to enable avatar uploads." })}
                />
              </div>
              <div>
                <div className="font-semibold">{profile.name}</div>
                <div className="text-sm text-muted-foreground">{profile.role} · {profile.company}</div>
                <button
                  onClick={() => avatarRef.current?.click()}
                  className="mt-1 text-xs text-primary hover:underline"
                >
                  Change photo
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Full name" value={profile.name} onChange={setField("name")} />
              <Field label="Email" value={profile.email} onChange={setField("email")} type="email" />
              <Field label="Company" value={profile.company} onChange={setField("company")} />
              <Field label="Role" value={profile.role} onChange={setField("role")} />
              <Field label="Country" value={profile.country} onChange={setField("country")} />
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Timezone
                </span>
                <select
                  value={profile.timezone}
                  onChange={(e) => setField("timezone")(e.target.value)}
                  className="mt-1.5 w-full h-10 px-3 rounded-lg bg-muted/50 border border-transparent focus:bg-card focus:border-ring outline-none text-sm transition-base"
                >
                  {["GMT-12:00", "GMT-08:00 — Pacific", "GMT-05:00 — Eastern", "GMT+00:00 — UTC", "GMT+01:00 — London", "GMT+05:30 — IST", "GMT+09:00 — Tokyo"].map((tz) => (
                    <option key={tz}>{tz}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 pt-4 border-t border-border">
              {isDirty && (
                <p className="text-xs text-muted-foreground">You have unsaved changes</p>
              )}
              <div className="flex gap-2 ml-auto">
                <button
                  onClick={handleCancel}
                  disabled={!isDirty}
                  className="h-10 px-4 rounded-xl border border-border bg-card text-sm font-medium hover:bg-muted transition-base disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={!isDirty || isSaving}
                  className="h-10 px-4 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-semibold shadow-glow hover:opacity-95 transition-base disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {isSaving ? "Saving…" : "Save changes"}
                </button>
              </div>
            </div>
          </PanelCard>

          {/* Preferences sidebar */}
          <div className="space-y-4">
            <PanelCard title="Quick preferences">
              <Toggle on={prefs.notifyEmail} onChange={setPref("notifyEmail")} label="Email alerts" desc="Orders and billing" />
              <Toggle on={prefs.notifyPush} onChange={setPref("notifyPush")} label="Push notifications" desc="Real-time browser alerts" />
              <Toggle on={prefs.weekly} onChange={setPref("weekly")} label="Weekly digest" desc="Performance report every Monday" />
            </PanelCard>
          </div>
        </div>
      )}

      {activeTab === "notifications" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <PanelCard title="Notifications" subtitle="Control what you hear about and when.">
            <Toggle on={prefs.notifyEmail} onChange={setPref("notifyEmail")} label="Email notifications" desc="Order, billing and customer alerts" />
            <Toggle on={prefs.notifyPush} onChange={setPref("notifyPush")} label="Push notifications" desc="Real-time updates in your browser" />
            <Toggle on={prefs.weekly} onChange={setPref("weekly")} label="Weekly summary" desc="Performance digest every Monday" />
          </PanelCard>
          <PanelCard title="Alert types" subtitle="Which events trigger a notification.">
            {[
              { label: "New order placed", desc: "Whenever a customer completes checkout" },
              { label: "Payment received", desc: "When a payment is confirmed" },
              { label: "Refund requested", desc: "When a customer opens a refund" },
              { label: "Low stock warning", desc: "When a product drops below 10 units" },
              { label: "New message", desc: "Inbox messages from customers" },
            ].map((item) => (
              <Toggle
                key={item.label}
                on={true}
                onChange={() => toast.info(`${item.label} preference saved`)}
                label={item.label}
                desc={item.desc}
              />
            ))}
          </PanelCard>
        </div>
      )}

      {activeTab === "security" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <PanelCard title="Security" subtitle="Keep your account safe.">
            <Toggle on={prefs.twofa} onChange={setPref("twofa")} label="Two-factor authentication" desc="Extra verification on every sign-in" />
            <div className="py-3 border-b border-border last:border-0">
              <button
                onClick={() => toast.info("Password reset email sent", { description: "Check your inbox for reset instructions." })}
                className="w-full h-10 rounded-xl border border-border bg-card text-sm font-medium hover:bg-muted transition-base"
              >
                Change password
              </button>
            </div>
            <div className="py-3">
              <button
                onClick={() => toast.success("Sessions revoked", { description: "All other devices have been signed out." })}
                className="w-full h-10 rounded-xl border border-border bg-card text-sm font-medium hover:bg-muted transition-base"
              >
                Revoke all other sessions
              </button>
            </div>
          </PanelCard>

          <PanelCard title="Danger zone" subtitle="Irreversible account actions.">
            <DangerAction
              label="Export your data"
              desc="Download all your data in a portable format."
              buttonLabel="Export"
              onClick={() => toast.success("Data export started", { description: "You'll receive an email with a download link shortly." })}
            />
            <DangerAction
              label="Delete account"
              desc="Permanently delete your account and all associated data."
              buttonLabel="Delete account"
              onClick={() => toast.error("Account deletion", { description: "Please contact support to delete your account." })}
            />
          </PanelCard>
        </div>
      )}
    </>
  );
}
