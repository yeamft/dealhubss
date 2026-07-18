import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useData, useCurrentUser, canManageRoom } from "@/lib/store";
import { cn } from "@/lib/utils";
import {
  FileText, Home, MessageSquare, Users, Shield, Activity as ActivityIcon,
  BarChart3, ListChecks, FileStack, Settings, LayoutGrid, FolderOpen,
  Upload, UserPlus, MoreHorizontal, ChevronRight,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { StatusPill, toneForStatus } from "./StatusPill";
import { ReadinessBar } from "./primitives";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UploadDialog } from "@/components/spx/UploadDialog";
import { format } from "date-fns";
import { toast } from "sonner";

export function RoomShell({ roomId, children }: { roomId: string; children: ReactNode }) {
  const room = useData((s) => s.rooms.find((r) => r.id === roomId));
  const me = useCurrentUser();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const allDocs = useData((s) => s.documents);
  const allRequests = useData((s) => s.requests);
  const memberships = useData((s) => s.memberships);
  const users = useData((s) => s.users);
  const changeRoomStatus = useData((s) => s.changeRoomStatus);
  const docs = useMemo(() => allDocs.filter((d) => d.roomId === roomId), [allDocs, roomId]);
  const requests = useMemo(() => allRequests.filter((r) => r.roomId === roomId), [allRequests, roomId]);
  const members = useMemo(() => memberships.filter((m) => m.roomId === roomId && m.active), [memberships, roomId]);
  const [uploadOpen, setUploadOpen] = useState(false);

  if (!room) {
    return <div className="p-8 text-sm text-muted-foreground">Data room not found.</div>;
  }

  const published = docs.filter((d) => d.status === "Published").length;
  const total = docs.length;
  const readiness = total ? Math.round((published / total) * 100) : 0;
  const overdue = requests.filter((r) => r.status === "Overdue").length;
  const canManage = canManageRoom(me.role);
  const memberUsers = members
    .map((m) => users.find((u) => u.id === m.userId))
    .filter(Boolean)
    .slice(0, 5);

  const groups = [
    {
      label: "Workspace",
      tabs: [
        { to: `/app/rooms/${roomId}`, label: "Overview", icon: Home, exact: true },
        { to: `/app/rooms/${roomId}/documents`, label: "Files", icon: FileText },
        { to: `/app/rooms/${roomId}/dd-index`, label: "Document Index", icon: LayoutGrid },
      ],
    },
    {
      label: "Collaboration",
      tabs: [
        { to: `/app/rooms/${roomId}/requests`, label: "Requests", icon: ListChecks, badge: overdue || undefined },
        { to: `/app/rooms/${roomId}/qa`, label: "Q&A", icon: MessageSquare },
        { to: `/app/rooms/${roomId}/members`, label: "People", icon: Users },
      ],
    },
    {
      label: "Governance",
      tabs: canManage
        ? [
            { to: `/app/rooms/${roomId}/permissions`, label: "Access", icon: Shield },
            { to: `/app/rooms/${roomId}/activity`, label: "Activity", icon: ActivityIcon },
            { to: `/app/rooms/${roomId}/analytics`, label: "Analytics", icon: BarChart3 },
            { to: `/app/rooms/${roomId}/reports`, label: "Reports", icon: FileStack },
            { to: `/app/rooms/${roomId}/settings`, label: "Settings", icon: Settings },
          ]
        : [
            { to: `/app/rooms/${roomId}/activity`, label: "Activity", icon: ActivityIcon },
            { to: `/app/rooms/${roomId}/reports`, label: "Reports", icon: FileStack },
          ],
    },
  ];

  const isActive = (to: string, exact?: boolean) =>
    exact ? pathname === to : pathname === to || pathname.startsWith(to + "/");

  return (
    <div className="flex min-h-full flex-col">
      <div className="border-b bg-surface">
        <div className="px-6 pt-5 pb-4">
          <nav className="mb-3 flex items-center gap-1 text-xs text-muted-foreground">
            <Link to="/app/rooms" className="hover:text-foreground">All rooms</Link>
            <ChevronRight className="h-3 w-3 opacity-50" />
            <span className="truncate text-foreground">{room.name}</span>
          </nav>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3.5">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-file-accent/10 text-file-accent">
                <FolderOpen className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-xl font-semibold tracking-tight">{room.name}</h1>
                  <StatusPill tone={toneForStatus(room.status)}>{room.status}</StatusPill>
                  <StatusPill
                    tone={
                      room.classification === "Restricted"
                        ? "restricted"
                        : room.classification === "Confidential"
                          ? "nda"
                          : "neutral"
                    }
                  >
                    {room.classification}
                  </StatusPill>
                  <span className="text-2xs text-muted-foreground">{room.transactionType}</span>
                </div>
                <p className="mt-1 max-w-2xl line-clamp-1 text-sm text-muted-foreground">{room.purpose}</p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-2xs text-muted-foreground">
                  <span className="tabular-nums">{published}/{total} published</span>
                  <span className="h-1 w-1 rounded-full bg-border" />
                  <div className="flex items-center gap-1.5">
                    <ReadinessBar value={readiness} className="h-1 w-16" />
                    <span className="tabular-nums">{readiness}%</span>
                  </div>
                  <span className="h-1 w-1 rounded-full bg-border" />
                  <span>Expires {format(new Date(room.expiryDate), "PP")}</span>
                  <span className="h-1 w-1 rounded-full bg-border" />
                  <div className="flex -space-x-1.5">
                    {memberUsers.map((u) =>
                      u ? (
                        <div
                          key={u.id}
                          title={u.name}
                          className="grid h-6 w-6 place-items-center rounded-full border-2 border-surface bg-primary text-[9px] font-semibold text-primary-foreground"
                        >
                          {u.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                        </div>
                      ) : null,
                    )}
                    {members.length > 5 && (
                      <div className="grid h-6 w-6 place-items-center rounded-full border-2 border-surface bg-muted text-[9px] font-semibold">
                        +{members.length - 5}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {canManage && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 gap-1.5 rounded-lg"
                    onClick={() => navigate({ to: "/app/rooms/$roomId/members", params: { roomId } })}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Invite Members
                  </Button>
                  <Button size="sm" className="h-9 gap-1.5 rounded-lg" onClick={() => setUploadOpen(true)}>
                    <Upload className="h-3.5 w-3.5" />
                    Upload Documents
                  </Button>
                </>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-9 w-9 rounded-lg p-0" aria-label="More actions">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => navigate({ to: "/app/rooms/$roomId/documents", params: { roomId } })}>
                    Open files
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate({ to: "/app/rooms/$roomId/reports", params: { roomId } })}>
                    Generate readiness report
                  </DropdownMenuItem>
                  {canManage && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => {
                          changeRoomStatus(roomId, "Paused");
                          toast.success("Room paused");
                        }}
                      >
                        Pause room
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          changeRoomStatus(roomId, "Closing");
                          toast.success("Room marked as closing");
                        }}
                      >
                        Begin closing
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        <div className="flex gap-4 overflow-x-auto scroll-thin px-6">
          {groups.map((g) => (
            <div key={g.label} className="flex shrink-0 items-end gap-0">
              <span className="mb-2.5 mr-1 hidden text-3xs font-semibold uppercase tracking-wide text-muted-foreground/70 xl:inline">
                {g.label}
              </span>
              {g.tabs.map((t) => {
                const active = isActive(t.to, (t as { exact?: boolean }).exact);
                return (
                  <Link
                    key={t.to}
                    to={t.to as any}
                    className={cn(
                      "relative flex shrink-0 items-center gap-1.5 px-3 py-2.5 text-sm font-medium transition-colors duration-150",
                      active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <t.icon className="h-3.5 w-3.5 opacity-70" />
                    {t.label}
                    {(t as { badge?: number }).badge ? (
                      <span className="rounded-full bg-destructive px-1.5 py-px text-3xs font-semibold text-destructive-foreground">
                        {(t as { badge?: number }).badge}
                      </span>
                    ) : null}
                    {active && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-file-accent" />}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 p-6">{children}</div>

      <UploadDialog open={uploadOpen} onOpenChange={setUploadOpen} roomId={roomId} />
    </div>
  );
}
