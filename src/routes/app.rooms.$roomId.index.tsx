import { createFileRoute, Link } from "@tanstack/react-router";
import { useData } from "@/lib/store";
import { ReadinessBar, SectionHeader } from "@/components/spx/primitives";
import { StatusPill, toneForStatus } from "@/components/spx/StatusPill";
import { SecurityBanner } from "@/components/spx/SecurityBanner";
import { format, formatDistanceToNow } from "date-fns";
import {
  FileText, ListChecks, MessageSquare, Shield, FileStack,
  ArrowRight, Users, Building2, Clock,
} from "lucide-react";

export const Route = createFileRoute("/app/rooms/$roomId/")({
  component: Overview,
});

function Overview() {
  const { roomId } = Route.useParams();
  const data = useData();
  const room = data.rooms.find((r) => r.id === roomId)!;
  const docs = data.documents.filter((d) => d.roomId === roomId);
  const members = data.memberships.filter((m) => m.roomId === roomId);
  const invitations = data.invitations.filter((i) => i.roomId === roomId);
  const requests = data.requests.filter((r) => r.roomId === roomId);
  const questions = data.questions.filter((q) => q.roomId === roomId);
  const alerts = data.securityAlerts.filter((a) => a.roomId === roomId && !a.resolved);
  const orgs = data.organizations.filter((o) => room.organizations.includes(o.id));
  const manager = data.users.find((u) => u.id === room.managerId);

  const published = docs.filter((d) => d.status === "Published").length;
  const readiness = docs.length ? Math.round((published / docs.length) * 100) : 0;
  const missing = requests.filter((r) => r.status !== "Accepted" && r.status !== "Not Applicable").length;
  const restricted = docs.filter((d) => d.classification === "Restricted").length;
  const ndaSecured = docs.filter((d) => d.ndaRequired).length;
  const openQ = questions.filter((q) => q.status !== "Published" && q.status !== "Closed").length;
  const pendingInv = invitations.filter((i) => i.status === "Pending" || i.status === "Opened").length;
  const ready = docs.filter((d) => d.status === "Ready to Publish").length;
  const roomActivity = data.activity.filter((a) => a.roomId === roomId);

  const shortcuts = [
    { to: "/app/rooms/$roomId/documents" as const, label: "Browse files", hint: `${docs.length} documents`, icon: FileText },
    { to: "/app/rooms/$roomId/requests" as const, label: "Request list", hint: `${missing} open`, icon: ListChecks },
    { to: "/app/rooms/$roomId/qa" as const, label: "Q&A", hint: `${openQ} open`, icon: MessageSquare },
    { to: "/app/rooms/$roomId/members" as const, label: "People", hint: `${members.length} members`, icon: Users },
    { to: "/app/rooms/$roomId/permissions" as const, label: "Access control", hint: "Bulk assign", icon: Shield },
    { to: "/app/rooms/$roomId/reports" as const, label: "Reports", hint: "Readiness & audit", icon: FileStack },
  ];

  return (
    <div className="space-y-6">
      {alerts.length > 0 && (
        <SecurityBanner variant={alerts[0].severity === "critical" ? "critical" : "unusual"}>
          {alerts[0].message}{" "}
          <Link to="/app/admin/security" className="ml-1 underline">
            Review security center
          </Link>
        </SecurityBanner>
      )}

      {/* Readiness — cleaner Dropbox-meets-ERP strip */}
      <div className="rounded-2xl border bg-card p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="overline-label">Deal room readiness</div>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="text-4xl font-semibold tabular-nums tracking-tight">{readiness}%</span>
              <span className="text-sm text-muted-foreground">
                {published} of {docs.length} files published
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" />
              Manager · <span className="text-foreground">{manager?.name}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Expires · <span className="text-foreground">{format(new Date(room.expiryDate), "PP")}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5" />
              {orgs.length} organizations
            </span>
          </div>
        </div>
        <ReadinessBar value={readiness} className="mt-4 h-2" />
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {[
            ["Uploaded", `${docs.length}`],
            ["Published", published],
            ["Ready", ready],
            ["Missing", missing],
            ["Restricted", restricted],
            ["NDA", ndaSecured],
            ["Invites", pendingInv],
            ["Questions", openQ],
          ].map(([label, value]) => (
            <div key={label as string} className="rounded-xl bg-surface-2 px-3 py-2.5">
              <div className="text-3xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
              <div className="mt-0.5 text-lg font-semibold tabular-nums">{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Dropbox-style shortcut tiles */}
      <div>
        <SectionHeader title="Jump to" />
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map((s) => (
            <Link
              key={s.label}
              to={s.to}
              params={{ roomId }}
              className="group flex items-center gap-3 rounded-xl border bg-card px-4 py-3.5 transition-colors hover:border-file-accent/35 hover:bg-muted/30"
            >
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-file-accent/10 text-file-accent">
                <s.icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium group-hover:text-file-accent">{s.label}</div>
                <div className="text-2xs text-muted-foreground">{s.hint}</div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-file-accent" />
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          <SectionHeader title="Room details" />
          <dl className="grid gap-x-8 gap-y-4 rounded-2xl border bg-card p-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">Purpose</dt>
              <dd className="mt-1">{room.purpose}</dd>
            </div>
            <div>
              <dt className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">Transaction type</dt>
              <dd className="mt-1">{room.transactionType}</dd>
            </div>
            <div>
              <dt className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">Status</dt>
              <dd className="mt-1">
                <StatusPill tone={toneForStatus(room.status)}>{room.status}</StatusPill>
              </dd>
            </div>
            <div>
              <dt className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">Classification</dt>
              <dd className="mt-1">
                <StatusPill tone={room.classification === "Restricted" ? "restricted" : "nda"}>
                  {room.classification}
                </StatusPill>
              </dd>
            </div>
            <div>
              <dt className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">Start date</dt>
              <dd className="mt-1">{format(new Date(room.startDate), "PP")}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">
                Participating organizations
              </dt>
              <dd className="mt-2 flex flex-wrap gap-1.5">
                {orgs.map((o) => (
                  <StatusPill key={o.id} tone="neutral">
                    {o.name}
                  </StatusPill>
                ))}
              </dd>
            </div>
          </dl>
        </div>

        <div className="space-y-4 lg:col-span-2">
          <SectionHeader title="Recent activity" />
          <ul className="divide-y rounded-2xl border bg-card">
            {roomActivity.slice(0, 6).map((a) => {
              const u = data.users.find((uu) => uu.id === a.userId);
              return (
                <li key={a.id} className="flex items-start justify-between gap-3 px-4 py-3 text-xs">
                  <div className="min-w-0">
                    <span className="font-medium">{u?.name ?? "—"}</span>
                    <span className="text-muted-foreground"> · {a.type.replace(/\./g, " → ")}</span>
                    {a.targetLabel && (
                      <div className="mt-0.5 truncate text-muted-foreground">{a.targetLabel}</div>
                    )}
                  </div>
                  <div className="shrink-0 text-2xs text-muted-foreground">
                    {formatDistanceToNow(new Date(a.at), { addSuffix: true })}
                  </div>
                </li>
              );
            })}
            {roomActivity.length === 0 && (
              <li className="px-4 py-8 text-center text-sm text-muted-foreground">No activity yet.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
