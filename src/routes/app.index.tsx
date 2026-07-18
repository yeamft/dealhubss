import { createFileRoute, Link } from "@tanstack/react-router";
import {
  useData,
  useCurrentUser,
  useSession,
  visibleRooms,
  isInternalRole,
} from "@/lib/store";
import { ReadinessBar, SectionHeader, EmptyState } from "@/components/spx/primitives";
import { StatusPill, toneForStatus } from "@/components/spx/StatusPill";
import { SecurityBanner } from "@/components/spx/SecurityBanner";
import {
  ArrowRight,
  FolderOpen,
  FileText,
  Mail,
  ListChecks,
  MessageSquare,
  Clock,
  ShieldAlert,
  Star,
  Upload,
} from "lucide-react";
import { formatDistanceToNow, format, isBefore, addDays } from "date-fns";
import { useMemo, useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/app/")({
  component: Dashboard,
});

function Dashboard() {
  const me = useCurrentUser();
  const data = useData();
  const recentViews = useSession((s) => s.recentViews);
  const starred = useSession((s) => s.starredDocIds);
  const rooms = visibleRooms(me.id, data);
  const alerts = data.securityAlerts.filter((a) => !a.resolved);
  const openInvites = data.invitations.filter(
    (i) =>
      (i.status === "Pending" || i.status === "Opened") &&
      (isInternalRole(me.role) || i.email === me.email),
  );
  const myRequests = data.requests.filter(
    (r) =>
      (r.ownerId === me.id || isInternalRole(me.role)) &&
      !["Accepted", "Completed", "Not Applicable", "Cancelled"].includes(r.status),
  );
  const myQuestions = data.questions.filter((q) => {
    if (isInternalRole(me.role)) return !["Published", "Closed"].includes(q.status);
    return q.submittedById === me.id && !["Published", "Closed"].includes(q.status);
  });
  const deadlines = useMemo(() => {
    const items: { label: string; at: string; to: string; params?: Record<string, string> }[] = [];
    rooms.forEach((r) => {
      if (isBefore(new Date(), addDays(new Date(r.expiryDate), 1))) {
        items.push({
          label: `${r.name} expires`,
          at: r.expiryDate,
          to: "/app/rooms/$roomId",
          params: { roomId: r.id },
        });
      }
    });
    myRequests
      .filter((r) => r.dueDate)
      .forEach((r) =>
        items.push({
          label: `Request ${r.number}: ${r.requestedDocument}`,
          at: r.dueDate,
          to: "/app/rooms/$roomId/requests",
          params: { roomId: r.roomId },
        }),
      );
    return items.sort((a, b) => +new Date(a.at) - +new Date(b.at)).slice(0, 6);
  }, [rooms, myRequests]);

  const myRecent = recentViews
    .filter((v) => v.userId === me.id)
    .slice(0, 6)
    .map((v) => ({
      view: v,
      doc: data.documents.find((d) => d.id === v.docId),
      room: data.rooms.find((r) => r.id === v.roomId),
    }))
    .filter((x) => x.doc);

  const continueRooms = rooms.slice(0, 3);
  const activity = data.activity
    .filter((a) => !a.roomId || rooms.some((r) => r.id === a.roomId))
    .slice(0, 8);

  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 320);
    return () => window.clearTimeout(t);
  }, []);

  if (!ready) {
    return (
      <div className="space-y-6 p-6" aria-busy="true" aria-label="Loading dashboard">
        <div className="space-y-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            <Skeleton className="h-5 w-40" />
            <div className="grid gap-2 sm:grid-cols-3">
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
            </div>
            <Skeleton className="h-48 rounded-xl" />
          </div>
          <div className="space-y-3">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-40 rounded-xl" />
            <Skeleton className="h-40 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  const primaryRoom = continueRooms[0];

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader
          title={`Good day, ${me.name.split(" ")[0]}`}
          description="Continue where you left off. Items below are filtered to your persona and permissions."
        />
        <div className="flex flex-wrap gap-2">
          {primaryRoom && (
            <Button asChild size="sm" className="h-9 rounded-lg gap-1.5">
              <Link to="/app/rooms/$roomId/documents" params={{ roomId: primaryRoom.id }}>
                <Upload className="h-3.5 w-3.5" />
                Open files
              </Link>
            </Button>
          )}
          <Button asChild size="sm" variant="outline" className="h-9 rounded-lg">
            <Link to="/app/rooms">Browse rooms</Link>
          </Button>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.slice(0, 2).map((a) => (
            <SecurityBanner key={a.id} variant={a.severity === "critical" ? "critical" : "unusual"}>
              {a.message}{" "}
              <Link to="/app/admin/security" className="ml-1 underline">
                Review
              </Link>
            </SecurityBanner>
          ))}
        </div>
      )}

      {/* Attention strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <ActionCard
          to="/app/admin/invitations"
          icon={Mail}
          label="Pending invitations"
          value={openInvites.length}
          hint="Review or resend"
          tone={openInvites.length ? "accent" : "default"}
        />
        <ActionCard
          to={myRequests[0] ? `/app/rooms/${myRequests[0].roomId}/requests` : "/app/rooms"}
          icon={ListChecks}
          label="Assigned requests"
          value={myRequests.length}
          hint="Need your next action"
          tone={myRequests.some((r) => r.status === "Overdue") ? "danger" : "default"}
        />
        <ActionCard
          to={myQuestions[0] ? `/app/rooms/${myQuestions[0].roomId}/qa` : "/app/rooms"}
          icon={MessageSquare}
          label="Open Q&A"
          value={myQuestions.length}
          hint="Awaiting draft or publish"
        />
        <ActionCard
          to="/app/admin/security"
          icon={ShieldAlert}
          label="Security alerts"
          value={alerts.length}
          hint="Unresolved signals"
          tone={alerts.length ? "danger" : "default"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Continue working */}
          <section>
            <SectionHeader
              title="Continue working"
              actions={
                <Link to="/app/rooms" className="text-xs text-file-accent hover:underline">
                  All rooms <ArrowRight className="inline h-3 w-3" />
                </Link>
              }
            />
            {continueRooms.length === 0 ? (
              <EmptyState
                className="mt-3"
                title="No accessible rooms"
                description="You do not currently have membership in an active data room."
                action={
                  <Link to="/app/admin/invitations" className="text-sm text-file-accent underline">
                    Check invitations
                  </Link>
                }
              />
            ) : (
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {continueRooms.map((r) => {
                  const docs = data.documents.filter((d) => d.roomId === r.id);
                  const pub = docs.filter((d) => d.status === "Published").length;
                  const readiness = docs.length ? Math.round((pub / docs.length) * 100) : 0;
                  return (
                    <Link
                      key={r.id}
                      to="/app/rooms/$roomId"
                      params={{ roomId: r.id }}
                      className="interactive-card group rounded-xl border bg-card p-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="grid h-9 w-9 place-items-center rounded-lg bg-file-accent/10 text-file-accent">
                          <FolderOpen className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium group-hover:text-file-accent">{r.name}</div>
                          <div className="mt-0.5 text-2xs text-muted-foreground">{r.transactionType}</div>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-2xs text-muted-foreground">
                        <StatusPill tone={toneForStatus(r.status)}>{r.status}</StatusPill>
                        <span>{readiness}%</span>
                      </div>
                      <ReadinessBar value={readiness} className="mt-1.5 h-1" />
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recently viewed */}
          <section>
            <SectionHeader title="Recently viewed documents" />
            {myRecent.length === 0 ? (
              <EmptyState
                className="mt-3"
                title="No recent documents"
                description="Open a file in any data room to see it here for quick return."
                action={
                  <Link to="/app/rooms" className="text-sm text-file-accent underline">
                    Browse data rooms
                  </Link>
                }
              />
            ) : (
              <ul className="mt-3 divide-y rounded-xl border bg-card">
                {myRecent.map(({ view, doc, room }) =>
                  doc ? (
                    <li key={view.docId + view.at}>
                      <Link
                        to="/app/rooms/$roomId/documents/$docId"
                        params={{ roomId: doc.roomId, docId: doc.id }}
                        className="interactive-row interactive-row-hover flex items-center gap-3 px-4 py-2.5"
                      >
                        <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium">{doc.name}</div>
                          <div className="truncate text-2xs text-muted-foreground">
                            {room?.name} · {formatDistanceToNow(new Date(view.at), { addSuffix: true })}
                          </div>
                        </div>
                        {starred.includes(doc.id) && <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />}
                      </Link>
                    </li>
                  ) : null,
                )}
              </ul>
            )}
          </section>

          {/* Accessible rooms table */}
          <section>
            <SectionHeader
              title="Accessible data rooms"
              actions={
                <Link to="/app/rooms" className="text-xs text-file-accent hover:underline">
                  View all
                </Link>
              }
            />
            <div className="mt-3 overflow-hidden rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-surface-2 text-2xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">Room</th>
                    <th className="px-3 py-2 text-left font-medium">Status</th>
                    <th className="px-3 py-2 text-left font-medium">Readiness</th>
                    <th className="px-3 py-2 text-left font-medium">Expiry</th>
                  </tr>
                </thead>
                <tbody>
                  {rooms.map((r) => {
                    const docs = data.documents.filter((d) => d.roomId === r.id);
                    const pub = docs.filter((d) => d.status === "Published").length;
                    const readiness = docs.length ? Math.round((pub / docs.length) * 100) : 0;
                    return (
                      <tr key={r.id} className="interactive-row border-t hover:bg-surface-2/60">
                        <td className="px-3 py-2.5">
                          <Link
                            to="/app/rooms/$roomId"
                            params={{ roomId: r.id }}
                            className="font-medium hover:text-file-accent"
                          >
                            {r.name}
                          </Link>
                          <div className="mt-0.5 text-2xs text-muted-foreground">{r.transactionType}</div>
                        </td>
                        <td className="px-3 py-2.5">
                          <StatusPill tone={toneForStatus(r.status)}>{r.status}</StatusPill>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2">
                            <ReadinessBar value={readiness} className="w-20" />
                            <span className="text-2xs tabular-nums text-muted-foreground">{readiness}%</span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(r.expiryDate), { addSuffix: true })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section>
            <SectionHeader title="Upcoming deadlines" />
            {deadlines.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed bg-surface-2 px-4 py-6 text-center text-sm text-muted-foreground">
                No upcoming deadlines in your accessible rooms.
              </p>
            ) : (
              <ul className="mt-3 divide-y rounded-xl border bg-card">
                {deadlines.map((d) => (
                  <li key={d.label + d.at}>
                    <Link
                      to={d.to as "/app/rooms/$roomId"}
                      params={d.params as { roomId: string }}
                      className="flex items-start gap-2 px-3 py-2.5 text-xs hover:bg-muted/40"
                    >
                      <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      <div className="min-w-0 flex-1">
                        <div className="font-medium">{d.label}</div>
                        <div className="text-2xs text-muted-foreground">{format(new Date(d.at), "PP")}</div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <SectionHeader
              title="Pending invitations"
              actions={
                <Link to="/app/admin/invitations" className="text-xs text-file-accent hover:underline">
                  Manage
                </Link>
              }
            />
            {openInvites.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed bg-surface-2 px-4 py-6 text-center text-sm text-muted-foreground">
                No pending invitations.
              </p>
            ) : (
              <ul className="mt-3 divide-y rounded-xl border bg-card">
                {openInvites.slice(0, 5).map((i) => {
                  const room = data.rooms.find((r) => r.id === i.roomId);
                  return (
                    <li key={i.id} className="px-3 py-2.5 text-xs">
                      <div className="font-medium">{i.name || i.email}</div>
                      <div className="text-muted-foreground">
                        {room?.name} · <StatusPill tone={toneForStatus(i.status)}>{i.status}</StatusPill>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section>
            <SectionHeader title="Recent activity" />
            <ul className="mt-3 divide-y rounded-xl border bg-card">
              {activity.map((a) => (
                <li key={a.id} className="px-3 py-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{a.type.replace(/\./g, " → ")}</span>
                    <span className="text-2xs text-muted-foreground">
                      {formatDistanceToNow(new Date(a.at), { addSuffix: true })}
                    </span>
                  </div>
                  {a.targetLabel && <div className="text-muted-foreground">{a.targetLabel}</div>}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

function ActionCard({
  to,
  icon: Icon,
  label,
  value,
  hint,
  tone = "default",
}: {
  to: string;
  icon: typeof Mail;
  label: string;
  value: number;
  hint: string;
  tone?: "default" | "accent" | "danger";
}) {
  const valueCls =
    tone === "accent" ? "text-file-accent" : tone === "danger" ? "text-destructive" : "text-foreground";
  return (
    <Link
      to={to as "/app"}
      className="interactive-card group rounded-xl border bg-card px-4 py-3.5 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-file-accent" />
      </div>
      <div className="mt-2 text-2xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className={`mt-0.5 text-2xl font-semibold tabular-nums ${valueCls}`}>{value}</div>
      <div className="mt-0.5 text-2xs text-muted-foreground">{hint}</div>
    </Link>
  );
}
