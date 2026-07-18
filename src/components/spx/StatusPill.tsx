import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type Tone = "neutral" | "success" | "warning" | "danger" | "info" | "nda" | "restricted" | "expired" | "draft" | "published";

const TONE: Record<Tone, string> = {
  neutral: "bg-muted text-muted-foreground border-border",
  success: "bg-[color-mix(in_oklab,var(--success)_15%,transparent)] text-[color:var(--success)] border-[color-mix(in_oklab,var(--success)_35%,transparent)]",
  warning: "bg-[color-mix(in_oklab,var(--warning)_18%,transparent)] text-[color:oklch(0.4_0.12_75)] border-[color-mix(in_oklab,var(--warning)_45%,transparent)]",
  danger: "bg-[color-mix(in_oklab,var(--destructive)_15%,transparent)] text-[color:var(--destructive)] border-[color-mix(in_oklab,var(--destructive)_35%,transparent)]",
  info: "bg-[color-mix(in_oklab,var(--info)_15%,transparent)] text-[color:var(--info)] border-[color-mix(in_oklab,var(--info)_35%,transparent)]",
  nda: "bg-[color-mix(in_oklab,var(--nda)_18%,transparent)] text-[color:var(--nda)] border-[color-mix(in_oklab,var(--nda)_40%,transparent)]",
  restricted: "bg-[color-mix(in_oklab,var(--restricted)_15%,transparent)] text-[color:var(--restricted)] border-[color-mix(in_oklab,var(--restricted)_35%,transparent)]",
  expired: "bg-[color-mix(in_oklab,var(--expired)_18%,transparent)] text-[color:var(--expired)] border-[color-mix(in_oklab,var(--expired)_45%,transparent)]",
  draft: "bg-muted text-muted-foreground border-border",
  published: "bg-[color-mix(in_oklab,var(--published)_15%,transparent)] text-[color:var(--published)] border-[color-mix(in_oklab,var(--published)_35%,transparent)]",
};

export function StatusPill({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-3xs font-semibold uppercase tracking-wider", TONE[tone], className)}>
      {children}
    </span>
  );
}


export function toneForStatus(s: string): Tone {
  const k = s.toLowerCase();
  if (k.includes("publish") || k.includes("completed") || k.includes("accept") || k.includes("active") || k.includes("answered")) return "success";
  if (k.includes("draft") || k.includes("setup") || k.includes("paused")) return "draft";
  if (k.includes("restrict")) return "restricted";
  if (k.includes("nda")) return "nda";
  if (k.includes("expired") || k.includes("overdue") || k.includes("archiv")) return "expired";
  if (k.includes("progress") || k.includes("review") || k.includes("submitted") || k.includes("assigned") || k.includes("pending") || k.includes("opened") || k.includes("approved") || k.includes("new")) return "info";
  if (k.includes("changes") || k.includes("warning") || k.includes("closing")) return "warning";
  if (k.includes("revoked") || k.includes("failed") || k.includes("disabled") || k.includes("rejected") || k.includes("critical") || k.includes("cancel")) return "danger";
  return "neutral";
}
