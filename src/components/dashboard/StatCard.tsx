import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface StatCardProps {
  label: string;
  value?: string | number;
  numericValue?: number;
  prefix?: string;
  suffix?: string;
  delta: number;
  icon: LucideIcon;
  spark?: number[];
  delay?: number;
}

function useCountUp(target: number, duration = 1000) {
  const [val, setVal] = useState(0);
  const startedAt = useRef<number | null>(null);
  useEffect(() => {
    let raf = 0;
    const tick = (t: number) => {
      if (startedAt.current == null) startedAt.current = t;
      const p = Math.min(1, (t - startedAt.current) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
}

function Sparkline({ data, positive }: { data: number[]; positive: boolean }) {
  const w = 80;
  const h = 28;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x},${y}`;
    })
    .join(" ");
  const stroke = positive ? "var(--color-success)" : "var(--color-destructive)";
  return (
    <svg width={w} height={h} className="overflow-visible">
      <defs>
        <linearGradient id={`g-${positive}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.25" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline
        fill={`url(#g-${positive})`}
        stroke="none"
        points={`0,${h} ${pts} ${w},${h}`}
      />
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        points={pts}
      />
    </svg>
  );
}

export function StatCard({
  label,
  value,
  numericValue,
  prefix = "",
  suffix = "",
  delta,
  icon: Icon,
  spark = [],
  delay = 0,
}: StatCardProps) {
  const positive = delta >= 0;
  const animated = useCountUp(numericValue ?? 0, 1200);
  const display =
    numericValue != null
      ? `${prefix}${Math.round(animated).toLocaleString()}${suffix}`
      : value;

  return (
    <div
      className="group relative rounded-2xl bg-card border border-border p-5 shadow-card overflow-hidden transition-base hover:-translate-y-0.5 hover:shadow-glow animate-float-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-mesh pointer-events-none" />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </div>
          <div className="mt-2 text-2xl md:text-[28px] font-bold tracking-tight tabular-nums">
            {display}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            <span
              className={cn(
                "inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md font-semibold",
                positive
                  ? "text-success bg-success/10"
                  : "text-destructive bg-destructive/10",
              )}
            >
              {positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {positive ? "+" : ""}
              {delta}%
            </span>
            <span className="text-muted-foreground">vs last week</span>
          </div>
        </div>
        <div className="shrink-0 flex flex-col items-end gap-2">
          <div className="h-10 w-10 rounded-xl bg-gradient-primary text-primary-foreground grid place-items-center shadow-soft">
            <Icon className="h-5 w-5" />
          </div>
          {spark.length > 0 && <Sparkline data={spark} positive={positive} />}
        </div>
      </div>
    </div>
  );
}
