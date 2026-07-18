import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function KPI({ label, value, hint, tone, className }: { label: string; value: ReactNode; hint?: ReactNode; tone?: "default" | "accent" | "danger" | "success"; className?: string }) {
  const toneCls = tone === "accent" ? "text-accent" : tone === "danger" ? "text-destructive" : tone === "success" ? "text-[color:var(--success)]" : "text-foreground";
  const barCls = tone === "accent" ? "bg-accent" : tone === "danger" ? "bg-destructive" : tone === "success" ? "bg-[color:var(--success)]" : "bg-primary";
  return (
    <div className={cn("group relative overflow-hidden rounded-xl border bg-card px-4 py-3.5 shadow-sm transition-shadow hover:shadow-md", className)}>
      <div className={cn("absolute inset-x-0 top-0 h-0.5 opacity-70", barCls)} />
      <div className="overline-label">{label}</div>
      <div className={cn("mt-1.5 text-2xl font-semibold tabular-nums leading-tight", toneCls)}>{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

export function ReadinessBar({ value, className }: { value: number; className?: string }) {
  const v = Math.max(0, Math.min(100, value));
  const color = v >= 80 ? "var(--success)" : v >= 50 ? "var(--warning)" : "var(--destructive)";
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)}>
      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${v}%`, backgroundColor: color }} />
    </div>
  );
}


export function SectionHeader({ title, description, actions, className }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-3 border-b pb-3", className)}>
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ title, description, action, className }: { title: string; description?: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-md border border-dashed bg-surface-2 px-6 py-12 text-center", className)}>
      <div className="text-sm font-semibold text-foreground">{title}</div>
      {description && <p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
