import { createFileRoute } from "@tanstack/react-router";
import { useData } from "@/lib/store";
import { StatusPill } from "@/components/spx/StatusPill";
import { SectionHeader, KPI } from "@/components/spx/primitives";
import { SecurityBanner } from "@/components/spx/SecurityBanner";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/app/admin/security")({
  component: Security,
});

function Security() {
  const data = useData();
  const resolve = useData((s) => s.resolveAlert);
  const alerts = data.securityAlerts;
  const open = alerts.filter((a) => !a.resolved);

  return (
    <div className="space-y-4 p-6">
      <SectionHeader title="Security Center" description="Unusual-login monitoring, geo anomalies, brute-force detection, and emergency alerts across all data rooms." />

      <div className="grid gap-3 md:grid-cols-4">
        <KPI label="Open alerts" value={open.length} tone={open.length ? "danger" : "default"} />
        <KPI label="Critical" value={open.filter((a) => a.severity === "critical").length} tone="danger" />
        <KPI label="Warnings" value={open.filter((a) => a.severity === "warning").length} />
        <KPI label="Resolved (30d)" value={alerts.filter((a) => a.resolved).length} tone="success" />
      </div>

      <div className="space-y-2">
        {alerts.map((a) => (
          <SecurityBanner
            key={a.id}
            variant={a.resolved ? "info" : a.severity === "critical" ? "critical" : "unusual"}
            title={`${a.type.replace(/_/g, " ").toUpperCase()} · ${format(new Date(a.at), "PPp")}`}
            actions={!a.resolved && <Button size="sm" variant="outline" onClick={() => { resolve(a.id); toast.success("Alert resolved"); }}><ShieldCheck className="h-3.5 w-3.5" />Resolve</Button>}
          >
            {a.message}
            {a.userId && <span className="text-muted-foreground"> · User: {data.users.find((u) => u.id === a.userId)?.name}</span>}
            {a.roomId && <span className="text-muted-foreground"> · Room: {data.rooms.find((r) => r.id === a.roomId)?.name}</span>}
            {a.resolved && <StatusPill tone="success" className="ml-2">Resolved</StatusPill>}
          </SecurityBanner>
        ))}
        {alerts.length === 0 && <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">No unresolved security alerts were detected.</div>}
      </div>
    </div>
  );
}
