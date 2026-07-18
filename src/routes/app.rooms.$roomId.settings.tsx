import { createFileRoute } from "@tanstack/react-router";
import { useData } from "@/lib/store";
import { StatusPill, toneForStatus } from "@/components/spx/StatusPill";
import { SectionHeader } from "@/components/spx/primitives";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Archive, Lock, Ban } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export const Route = createFileRoute("/app/rooms/$roomId/settings")({
  component: Settings,
});

function Settings() {
  const { roomId } = Route.useParams();
  const data = useData();
  const change = useData((s) => s.changeRoomStatus);
  const room = data.rooms.find((r) => r.id === roomId)!;

  const closureActions = [
    { label: "Disable new logins", tone: "warning" },
    { label: "Disable downloads", tone: "warning" },
    { label: "Set read-only period", tone: "info" },
    { label: "Revoke external access", tone: "warning" },
    { label: "Preserve internal access", tone: "neutral" },
    { label: "Export room index", tone: "neutral" },
    { label: "Export permission report", tone: "neutral" },
    { label: "Export audit report", tone: "neutral" },
    { label: "Archive all published versions", tone: "neutral" },
    { label: "Generate closure summary", tone: "info" },
  ] as const;

  return (
    <div className="space-y-6">
      <SectionHeader title="Room settings" description="Configure classification, retention, and closure workflow." />

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-md border bg-card p-4">
          <div className="text-2xs font-semibold uppercase tracking-wide text-muted-foreground">Room profile</div>
          <dl className="mt-2 grid grid-cols-2 gap-y-1 text-sm">
            <dt className="text-muted-foreground">Name</dt><dd className="font-medium">{room.name}</dd>
            <dt className="text-muted-foreground">Status</dt><dd><StatusPill tone={toneForStatus(room.status)}>{room.status}</StatusPill></dd>
            <dt className="text-muted-foreground">Classification</dt><dd>{room.classification}</dd>
            <dt className="text-muted-foreground">Start</dt><dd>{format(new Date(room.startDate), "PP")}</dd>
            <dt className="text-muted-foreground">Expiry</dt><dd>{format(new Date(room.expiryDate), "PP")}</dd>
          </dl>
        </div>

        <div className="rounded-md border bg-card p-4">
          <div className="text-2xs font-semibold uppercase tracking-wide text-muted-foreground">Room status</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {(["Active", "Restricted", "Closing", "Closed", "Archived", "Disabled"] as const).map((s) => (
              <Button key={s} size="sm" variant={room.status === s ? "default" : "outline"} onClick={() => { change(roomId, s); toast.info(`Room status changed to ${s}`); }}>{s}</Button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-md border border-[color-mix(in_oklab,var(--destructive)_35%,transparent)] bg-[color-mix(in_oklab,var(--destructive)_5%,transparent)] p-4">
        <div className="flex items-center gap-2 text-[color:var(--destructive)]">
          <AlertTriangle className="h-4 w-4" />
          <div className="text-sm font-semibold">Secure closure and archiving</div>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Room closure preserves documents, versions, permission history, NDA signatures, audit logs, and security events. It does not delete any records.</p>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          {closureActions.map((a) => (
            <label key={a.label} className="flex items-center gap-2 rounded-sm border bg-surface p-2 text-xs">
              <input type="checkbox" /> {a.label}
            </label>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <Button size="sm" variant="outline" onClick={() => { change(roomId, "Closing"); toast.warning("Room moved to Closing status"); }}><Lock className="h-3.5 w-3.5" />Begin closure</Button>
          <Button size="sm" variant="outline" onClick={() => { change(roomId, "Archived"); toast.info("Room archived"); }}><Archive className="h-3.5 w-3.5" />Archive room</Button>
          <Button size="sm" variant="destructive" onClick={() => { change(roomId, "Disabled"); toast.error("Room disabled"); }}><Ban className="h-3.5 w-3.5" />Disable</Button>
        </div>
      </div>
    </div>
  );
}
