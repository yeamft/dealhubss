import { cn } from "@/lib/utils";

export function Watermark({ user, org, docId, className }: { user: string; org: string; docId: string; className?: string }) {
  const stamp = new Date().toLocaleString();
  const line = `${user} · ${org} · ${docId} · ${stamp}`;
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden select-none", className)} aria-hidden>
      <div className="absolute inset-0 grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", gridTemplateRows: "repeat(6, 1fr)" }}>
        {Array.from({ length: 18 }).map((_, i) => (
          <div key={i} className="flex items-center justify-center">
            <span
              className="whitespace-nowrap font-mono text-3xs uppercase tracking-widest text-foreground/25"
              style={{ transform: "rotate(-28deg)" }}
            >
              {line}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
