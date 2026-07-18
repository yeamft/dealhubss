import { createFileRoute } from "@tanstack/react-router";
import { useData, useCurrentUser, isInternalRole } from "@/lib/store";
import { StatusPill } from "@/components/spx/StatusPill";
import { SectionHeader } from "@/components/spx/primitives";
import { useState } from "react";
import { format, formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/app/rooms/$roomId/activity")({
  component: ActivityPage,
});

function ActivityPage() {
  const { roomId } = Route.useParams();
  const data = useData();
  const me = useCurrentUser();
  const isInt = isInternalRole(me.role);
  const [type, setType] = useState<string>("all");
  const [userId, setUserId] = useState<string>("all");

  let events = data.activity.filter((a) => a.roomId === roomId);
  if (!isInt) events = events.filter((a) => a.userId === me.id);
  if (type !== "all") events = events.filter((a) => a.type === type);
  if (userId !== "all") events = events.filter((a) => a.userId === userId);

  const types = Array.from(new Set(data.activity.map((a) => a.type)));
  const room = data.rooms.find((r) => r.id === roomId)!;
  const orgUsers = data.users.filter((u) => room.organizations.includes(u.orgId));

  return (
    <div className="space-y-4">
      <SectionHeader title="Activity Timeline" description={isInt ? "Chronological Deal Room activity across all users." : "Your permitted activity in this data room."} />
      {isInt && (
        <div className="flex flex-wrap gap-2 text-xs">
          <select className="h-9 rounded-sm border bg-surface px-2" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All event types</option>
            {types.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <select className="h-9 rounded-sm border bg-surface px-2" value={userId} onChange={(e) => setUserId(e.target.value)}>
            <option value="all">All users</option>
            {orgUsers.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </div>
      )}
      <ol className="relative space-y-2 border-l pl-4">
        {events.map((a) => {
          const u = data.users.find((uu) => uu.id === a.userId);
          const o = data.organizations.find((oo) => oo.id === (a.orgId ?? u?.orgId));
          return (
            <li key={a.id} className="rounded-md border bg-card p-3 text-xs">
              <div className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-background" style={{ backgroundColor: a.severity === "critical" ? "var(--destructive)" : a.severity === "warning" ? "var(--warning)" : "var(--info)" }} />
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="font-medium">{u?.name}</span>
                  {o && <span className="text-muted-foreground"> · {o.name}</span>}
                  <span className="text-muted-foreground"> · {a.type}</span>
                </div>
                <div className="flex items-center gap-2 text-2xs text-muted-foreground">
                  {a.severity === "warning" && <StatusPill tone="warning">warning</StatusPill>}
                  {a.severity === "critical" && <StatusPill tone="danger">critical</StatusPill>}
                  <span>{format(new Date(a.at), "PPp")}</span>
                </div>
              </div>
              {a.targetLabel && <div className="mt-0.5 text-muted-foreground">{a.targetLabel}</div>}
              {a.detail && <div className="mt-0.5 text-muted-foreground">{a.detail}</div>}
            </li>
          );
        })}
        {events.length === 0 && <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">No events match the current filters.</div>}
      </ol>
    </div>
  );
}
