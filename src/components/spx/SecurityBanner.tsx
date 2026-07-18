import { cn } from "@/lib/utils";
import { AlertTriangle, Info, Lock, ShieldAlert, Clock, EyeOff } from "lucide-react";
import type { ReactNode } from "react";

type Variant = "nda" | "view-only" | "watermark" | "expiry" | "unusual" | "info" | "critical";

const CFG: Record<Variant, { icon: any; title: string; cls: string }> = {
  nda: { icon: Lock, title: "NDA Required", cls: "border-[color-mix(in_oklab,var(--nda)_45%,transparent)] bg-[color-mix(in_oklab,var(--nda)_10%,transparent)] text-[color:var(--nda)]" },
  "view-only": { icon: EyeOff, title: "View Only", cls: "border-border bg-surface-2 text-foreground" },
  watermark: { icon: ShieldAlert, title: "Watermarked Download", cls: "border-[color-mix(in_oklab,var(--warning)_45%,transparent)] bg-[color-mix(in_oklab,var(--warning)_10%,transparent)] text-[color:oklch(0.4_0.12_75)]" },
  expiry: { icon: Clock, title: "Access Expiry", cls: "border-[color-mix(in_oklab,var(--expired)_45%,transparent)] bg-[color-mix(in_oklab,var(--expired)_10%,transparent)] text-[color:var(--expired)]" },
  unusual: { icon: AlertTriangle, title: "Unusual Session", cls: "border-[color-mix(in_oklab,var(--warning)_50%,transparent)] bg-[color-mix(in_oklab,var(--warning)_12%,transparent)] text-[color:oklch(0.4_0.12_75)]" },
  info: { icon: Info, title: "Notice", cls: "border-[color-mix(in_oklab,var(--info)_40%,transparent)] bg-[color-mix(in_oklab,var(--info)_10%,transparent)] text-[color:var(--info)]" },
  critical: { icon: AlertTriangle, title: "Security Alert", cls: "border-[color-mix(in_oklab,var(--destructive)_50%,transparent)] bg-[color-mix(in_oklab,var(--destructive)_10%,transparent)] text-[color:var(--destructive)]" },
};

export function SecurityBanner({ variant, title, children, actions, className }: { variant: Variant; title?: string; children: ReactNode; actions?: ReactNode; className?: string }) {
  const { icon: Icon, title: defTitle, cls } = CFG[variant];
  return (
    <div className={cn("flex items-start gap-3 rounded-md border px-3 py-2.5 text-sm", cls, className)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="flex-1">
        <div className="text-sm font-semibold">{title ?? defTitle}</div>
        <div className="mt-0.5 text-sm opacity-90">{children}</div>
      </div>
      {actions}
    </div>
  );
}
