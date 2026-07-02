import { useEffect, useState } from "react";
import { Palette, X, RefreshCw, Check } from "lucide-react";
import { useTheme, FONT_OPTIONS, PRESET_PRIMARIES } from "@/context/ThemeContext";

export function ThemePanelButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Customise theme"
        title="Customise theme"
        className="fixed bottom-5 right-5 z-40 h-12 w-12 rounded-full bg-gradient-primary text-primary-foreground shadow-glow grid place-items-center hover:scale-105 active:scale-95 transition-base"
      >
        <Palette className="h-5 w-5" />
      </button>
      {open && <ThemeDrawer onClose={() => setOpen(false)} />}
    </>
  );
}

function ThemeDrawer({ onClose }: { onClose: () => void }) {
  const { config, update, reset } = useTheme();
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-float-up" onClick={onClose} />
      <aside className="relative w-full max-w-[380px] h-full bg-card border-l border-border shadow-card overflow-y-auto animate-float-up">
        <div className="sticky top-0 bg-card/80 backdrop-blur px-5 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h3 className="font-semibold tracking-tight">Theme Studio</h3>
            <p className="text-xs text-muted-foreground">Live preview · saved automatically</p>
          </div>
          <button onClick={onClose} className="h-9 w-9 rounded-lg hover:bg-muted grid place-items-center"><X className="h-4 w-4" /></button>
        </div>

        <div className="p-5 space-y-7">
          <Section title="Primary colour">
            <div className="grid grid-cols-4 gap-2">
              {PRESET_PRIMARIES.map((p) => {
                const active = config.primary === p.value;
                return (
                  <button key={p.name} onClick={() => update({ primary: p.value })}
                    className="group relative aspect-square rounded-xl border border-border overflow-hidden hover:scale-105 transition-base"
                    style={{ background: `oklch(${p.value})` }} title={p.name}>
                    {active && <Check className="absolute inset-0 m-auto h-5 w-5 text-white drop-shadow" />}
                  </button>
                );
              })}
            </div>
          </Section>

          <Section title="Accent colour">
            <div className="grid grid-cols-4 gap-2">
              {PRESET_PRIMARIES.map((p) => {
                const active = config.accent === p.value;
                return (
                  <button key={p.name} onClick={() => update({ accent: p.value })}
                    className="group relative aspect-square rounded-xl border border-border overflow-hidden hover:scale-105 transition-base"
                    style={{ background: `oklch(${p.value})` }} title={p.name}>
                    {active && <Check className="absolute inset-0 m-auto h-5 w-5 text-white drop-shadow" />}
                  </button>
                );
              })}
            </div>
          </Section>

          <Section title="Heading font">
            <FontGrid value={config.fontDisplay} onChange={(f) => update({ fontDisplay: f })} />
          </Section>
          <Section title="Body font">
            <FontGrid value={config.fontSans} onChange={(f) => update({ fontSans: f })} />
          </Section>

          <Section title={`Corner radius · ${config.radius.toFixed(2)}rem`}>
            <input type="range" min={0} max={1.6} step={0.05} value={config.radius}
              onChange={(e) => update({ radius: Number(e.target.value) })}
              className="w-full accent-[color:oklch(var(--primary))]" />
            <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
              <span>Square</span><span>Soft</span><span>Pill</span>
            </div>
          </Section>

          <button onClick={reset}
            className="w-full h-10 rounded-xl border border-border hover:bg-muted text-sm font-medium flex items-center justify-center gap-2 transition-base">
            <RefreshCw className="h-3.5 w-3.5" /> Reset to defaults
          </button>
        </div>
      </aside>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-xs uppercase tracking-[0.18em] font-semibold text-muted-foreground mb-2.5">{title}</h4>
      {children}
    </div>
  );
}

function FontGrid({ value, onChange }: { value: string; onChange: (f: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {FONT_OPTIONS.map((f) => {
        const active = value === f;
        return (
          <button key={f} onClick={() => onChange(f)}
            className={`px-3 py-2 rounded-lg border text-left text-sm transition-base ${active ? "border-primary bg-primary/10 text-foreground" : "border-border hover:bg-muted"}`}
            style={{ fontFamily: `"${f}", system-ui` }}>
            {f}
          </button>
        );
      })}
    </div>
  );
}
