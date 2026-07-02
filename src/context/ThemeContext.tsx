import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type ThemeConfig = {
  primary: string;   // oklch values: "L C H"
  accent: string;
  radius: number;    // rem
  fontDisplay: string;
  fontSans: string;
};

const DEFAULT: ThemeConfig = {
  primary: "0.62 0.14 195",
  accent: "0.78 0.16 75",
  radius: 0.875,
  fontDisplay: "Sora",
  fontSans: "Inter",
};

export const FONT_OPTIONS = ["Inter", "Sora", "Manrope", "Plus Jakarta Sans", "DM Sans", "Space Grotesk", "Poppins", "Roboto"];

export const PRESET_PRIMARIES = [
  { name: "Cyan", value: "0.62 0.14 195" },
  { name: "Indigo", value: "0.55 0.18 270" },
  { name: "Violet", value: "0.58 0.22 295" },
  { name: "Rose", value: "0.65 0.22 15" },
  { name: "Emerald", value: "0.65 0.16 155" },
  { name: "Amber", value: "0.78 0.16 75" },
  { name: "Slate", value: "0.45 0.04 250" },
  { name: "Sky", value: "0.66 0.13 230" },
];

const STORAGE_KEY = "lumina-theme-config";

type Ctx = {
  config: ThemeConfig;
  update: (patch: Partial<ThemeConfig>) => void;
  reset: () => void;
};
const ThemeContext = createContext<Ctx | null>(null);

function applyToRoot(c: ThemeConfig) {
  const root = document.documentElement;
  root.style.setProperty("--primary", `oklch(${c.primary})`);
  root.style.setProperty("--ring", `oklch(${c.primary})`);
  root.style.setProperty("--chart-1", `oklch(${c.primary})`);
  root.style.setProperty("--accent", `oklch(${c.accent})`);
  root.style.setProperty("--chart-2", `oklch(${c.accent})`);
  root.style.setProperty("--radius", `${c.radius}rem`);
  // Font: inject via root style; also load Google font
  document.body.style.fontFamily = `"${c.fontSans}", system-ui, sans-serif`;
  root.style.setProperty("--font-display", `"${c.fontDisplay}", "${c.fontSans}", system-ui, sans-serif`);
  root.style.setProperty("--font-sans", `"${c.fontSans}", system-ui, sans-serif`);
  ensureFontLoaded(c.fontDisplay);
  ensureFontLoaded(c.fontSans);
}

function ensureFontLoaded(name: string) {
  const id = `gf-${name.replace(/\s+/g, "-")}`;
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name)}:wght@400;500;600;700;800&display=swap`;
  document.head.appendChild(link);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<ThemeConfig>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...DEFAULT, ...JSON.parse(raw) } : DEFAULT;
    } catch { return DEFAULT; }
  });

  useEffect(() => {
    applyToRoot(config);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  }, [config]);

  return (
    <ThemeContext.Provider value={{
      config,
      update: (patch) => setConfig((c) => ({ ...c, ...patch })),
      reset: () => setConfig(DEFAULT),
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be inside ThemeProvider");
  return ctx;
}
