import { useData } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { X, Upload, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

export function UploadTray() {
  const jobs = useData((s) => s.uploadJobs);
  const cancelUpload = useData((s) => s.cancelUpload);
  const retryUpload = useData((s) => s.retryUpload);
  const active = jobs.filter((j) => j.status === "uploading" || j.status === "queued" || j.status === "error").slice(0, 8);
  const recentDone = jobs.filter((j) => j.status === "done").slice(0, 3);
  const show = [...active, ...recentDone].slice(0, 8);
  const [minimized, setMinimized] = useState(false);

  if (show.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 w-[340px] overflow-hidden rounded-xl border bg-card shadow-lg">
      <div className="flex items-center justify-between border-b bg-surface-2 px-3 py-2">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <Upload className="h-3.5 w-3.5 text-file-accent" />
          Uploads
          {active.length > 0 && (
            <span className="rounded-full bg-file-accent/10 px-1.5 text-3xs text-file-accent">
              {active.length} active
            </span>
          )}
        </div>
        <button
          type="button"
          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          onClick={() => setMinimized((m) => !m)}
          aria-label={minimized ? "Expand uploads" : "Minimize uploads"}
        >
          {minimized ? <Upload className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
        </button>
      </div>
      {!minimized && (
        <ul className="max-h-64 overflow-y-auto scroll-thin p-2">
          {show.map((j) => (
            <li key={j.id} className="rounded-lg px-2 py-2 hover:bg-muted/40">
              <div className="flex items-start gap-2">
                <StatusIcon status={j.status} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-medium">{j.name}</div>
                  {j.status === "uploading" && (
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-file-accent transition-all duration-200"
                        style={{ width: `${j.progress}%` }}
                      />
                    </div>
                  )}
                  <div className="mt-0.5 text-3xs text-muted-foreground">
                    {j.status === "uploading" && `${Math.round(j.progress)}%`}
                    {j.status === "done" && "Complete"}
                    {j.status === "error" && (j.error ?? "Failed")}
                    {j.status === "cancelled" && "Cancelled"}
                  </div>
                </div>
                {j.status === "uploading" && (
                  <Button variant="ghost" size="sm" className="h-6 px-1.5 text-3xs" onClick={() => cancelUpload(j.id)}>
                    Cancel
                  </Button>
                )}
                {j.status === "error" && (
                  <Button variant="ghost" size="sm" className="h-6 px-1.5 text-3xs" onClick={() => retryUpload(j.id)}>
                    Retry
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StatusIcon({ status }: { status: string }) {
  if (status === "done") return <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 text-[color:var(--success)]" />;
  if (status === "error") return <AlertCircle className="mt-0.5 h-3.5 w-3.5 text-destructive" />;
  return <Loader2 className={cn("mt-0.5 h-3.5 w-3.5 animate-spin text-file-accent")} />;
}
