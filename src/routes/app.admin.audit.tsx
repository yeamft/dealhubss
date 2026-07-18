import { createFileRoute } from "@tanstack/react-router";
import { useData } from "@/lib/store";
import { StatusPill } from "@/components/spx/StatusPill";
import { SectionHeader, EmptyState } from "@/components/spx/primitives";
import { Button } from "@/components/ui/button";
import { Download, Search, Lock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { format, subDays, isBefore } from "date-fns";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/admin/audit")({
  component: Audit,
});

function Audit() {
  const data = useData();
  const [q, setQ] = useState("");
  const [severity, setSeverity] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [range, setRange] = useState<"7" | "30" | "90" | "all">("all");

  const types = useMemo(
    () => Array.from(new Set(data.activity.map((a) => a.type))).sort(),
    [data.activity],
  );

  const events = useMemo(() => {
    const since =
      range === "all" ? null : subDays(new Date(), Number(range));
    return data.activity.filter((a) => {
      if (severity !== "all" && (a.severity ?? "info") !== severity) return false;
      if (typeFilter !== "all" && a.type !== typeFilter) return false;
      if (since && isBefore(new Date(a.at), since)) return false;
      if (!q) return true;
      const hay = `${a.type} ${a.targetLabel ?? ""} ${a.detail ?? ""} ${data.users.find((u) => u.id === a.userId)?.name ?? ""}`.toLowerCase();
      return hay.includes(q.toLowerCase());
    });
  }, [data.activity, data.users, q, severity, typeFilter, range]);

  const exportCSV = () => {
    const rows = [
      ["When", "User", "Type", "Room", "Target", "Detail", "Severity"],
      ...events.map((a) => [
        a.at,
        data.users.find((u) => u.id === a.userId)?.name ?? "",
        a.type,
        data.rooms.find((r) => r.id === a.roomId)?.name ?? "",
        a.targetLabel ?? "",
        a.detail ?? "",
        a.severity ?? "info",
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `audit-log.csv`;
    a.click();
    toast.success("Audit log exported (append-only snapshot)");
  };

  return (
    <div className="space-y-4 p-6">
      <SectionHeader
        title="Immutable Audit Log"
        description="Append-only record of every permission change, view, download, invitation, and NDA event. Entries cannot be edited or deleted."
        actions={
          <Button size="sm" variant="outline" className="rounded-lg gap-1.5" onClick={exportCSV}>
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        }
      />

      <div className="flex items-start gap-2 rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        This log is write-once. There are no edit or delete controls by design.
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-lg border bg-surface px-2.5">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search audit events…"
            className="h-9 border-0 shadow-none focus-visible:ring-0"
          />
        </div>
        <select
          className="h-9 rounded-lg border bg-surface px-2 text-xs"
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
        >
          <option value="all">All severities</option>
          <option value="info">Info</option>
          <option value="warning">Warning</option>
          <option value="critical">Critical</option>
        </select>
        <select
          className="h-9 rounded-lg border bg-surface px-2 text-xs"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">All event types</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          className="h-9 rounded-lg border bg-surface px-2 text-xs"
          value={range}
          onChange={(e) => setRange(e.target.value as typeof range)}
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
          <option value="all">All time</option>
        </select>
      </div>

      {events.length === 0 ? (
        <EmptyState
          title="No matching events"
          description="Try clearing search or widening the date range. New actions appear here automatically."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <table className="w-full text-xs">
            <thead className="bg-surface-2 text-2xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-left font-medium">When</th>
                <th className="px-3 py-2 text-left font-medium">User</th>
                <th className="px-3 py-2 text-left font-medium">Type</th>
                <th className="px-3 py-2 text-left font-medium">Room</th>
                <th className="px-3 py-2 text-left font-medium">Target / Detail</th>
                <th className="px-3 py-2 text-left font-medium">Severity</th>
              </tr>
            </thead>
            <tbody>
              {events.map((a) => (
                <tr key={a.id} className="interactive-row border-t hover:bg-muted/40">
                  <td className="px-3 py-2 tabular-nums text-muted-foreground">
                    {format(new Date(a.at), "PPp")}
                  </td>
                  <td className="px-3 py-2">{data.users.find((u) => u.id === a.userId)?.name}</td>
                  <td className="px-3 py-2 font-mono text-2xs">{a.type}</td>
                  <td className="px-3 py-2 text-muted-foreground">
                    {data.rooms.find((r) => r.id === a.roomId)?.name ?? "—"}
                  </td>
                  <td className="px-3 py-2">{a.targetLabel ?? a.detail ?? "—"}</td>
                  <td className="px-3 py-2">
                    <StatusPill
                      tone={
                        a.severity === "critical"
                          ? "danger"
                          : a.severity === "warning"
                            ? "warning"
                            : "info"
                      }
                    >
                      {a.severity ?? "info"}
                    </StatusPill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
