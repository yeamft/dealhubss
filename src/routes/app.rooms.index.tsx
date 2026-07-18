import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useData, useCurrentUser, visibleRooms, canManageRoom } from "@/lib/store";
import { StatusPill, toneForStatus } from "@/components/spx/StatusPill";
import { ReadinessBar, SectionHeader, EmptyState } from "@/components/spx/primitives";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  LayoutGrid, List, Search, Plus, FolderOpen, Users, FileText, MoreHorizontal, X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import type { Room, TransactionType } from "@/lib/data/types";

export const Route = createFileRoute("/app/rooms/")({
  component: RoomsList,
});

function RoomsList() {
  const me = useCurrentUser();
  const data = useData();
  const navigate = useNavigate();
  const createRoom = useData((s) => s.createRoom);
  const changeRoomStatus = useData((s) => s.changeRoomStatus);
  const rooms = visibleRooms(me.id, data);
  const [q, setQ] = useState("");
  const [view, setView] = useState<"grid" | "list">("list");
  const [status, setStatus] = useState("all");
  const [classification, setClassification] = useState("all");
  const [owner, setOwner] = useState("all");
  const [sort, setSort] = useState<"name" | "expiry" | "readiness">("name");
  const [createOpen, setCreateOpen] = useState(false);
  const canCreate = canManageRoom(me.role);

  const managers = useMemo(() => {
    const ids = new Set(rooms.map((r) => r.managerId));
    return data.users.filter((u) => ids.has(u.id));
  }, [rooms, data.users]);

  const filtered = useMemo(() => {
    let list = rooms
      .filter((r) => (q ? (r.name + r.purpose + r.transactionType).toLowerCase().includes(q.toLowerCase()) : true))
      .filter((r) => (status === "all" ? true : r.status === status))
      .filter((r) => (classification === "all" ? true : r.classification === classification))
      .filter((r) => (owner === "all" ? true : r.managerId === owner));

    list = [...list].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "expiry") return +new Date(a.expiryDate) - +new Date(b.expiryDate);
      const ra = readinessOf(a, data);
      const rb = readinessOf(b, data);
      return rb - ra;
    });
    return list;
  }, [rooms, q, status, classification, owner, sort, data]);

  const chips = [
    status !== "all" && { key: "status", label: `Status: ${status}`, clear: () => setStatus("all") },
    classification !== "all" && {
      key: "class",
      label: `Class: ${classification}`,
      clear: () => setClassification("all"),
    },
    owner !== "all" && {
      key: "owner",
      label: `Owner: ${data.users.find((u) => u.id === owner)?.name ?? owner}`,
      clear: () => setOwner("all"),
    },
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  return (
    <div className="space-y-5 p-6">
      <SectionHeader
        title="Data Rooms"
        description="Secure workspaces for diligence. You only see rooms where you hold an active membership."
        actions={
          canCreate ? (
            <Button size="sm" className="h-9 gap-1.5 rounded-lg" onClick={() => setCreateOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Create room
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-lg border bg-surface px-3">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search rooms…"
            className="h-9 border-0 shadow-none focus-visible:ring-0"
          />
        </div>
        <select className="h-9 rounded-lg border bg-surface px-2.5 text-xs" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          {["Setup", "Active", "Paused", "Restricted", "Closing", "Archived", "Expired"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select className="h-9 rounded-lg border bg-surface px-2.5 text-xs" value={classification} onChange={(e) => setClassification(e.target.value)}>
          <option value="all">All classifications</option>
          <option value="Internal">Internal</option>
          <option value="Confidential">Confidential</option>
          <option value="Restricted">Restricted</option>
        </select>
        <select className="h-9 rounded-lg border bg-surface px-2.5 text-xs" value={owner} onChange={(e) => setOwner(e.target.value)}>
          <option value="all">All owners</option>
          {managers.map((u) => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>
        <select className="h-9 rounded-lg border bg-surface px-2.5 text-xs" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
          <option value="name">Sort: Name</option>
          <option value="expiry">Sort: Expiry</option>
          <option value="readiness">Sort: Readiness</option>
        </select>
        <div className="flex overflow-hidden rounded-lg border">
          <button type="button" className={cn("grid h-9 w-9 place-items-center", view === "list" && "bg-muted")} onClick={() => setView("list")}>
            <List className="h-3.5 w-3.5" />
          </button>
          <button type="button" className={cn("grid h-9 w-9 place-items-center", view === "grid" && "bg-muted")} onClick={() => setView("grid")}>
            <LayoutGrid className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {chips.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={c.clear}
              className="inline-flex items-center gap-1 rounded-full border bg-surface px-2.5 py-1 text-2xs font-medium hover:bg-muted"
            >
              {c.label}
              <X className="h-3 w-3" />
            </button>
          ))}
          <button
            type="button"
            className="text-2xs text-file-accent hover:underline"
            onClick={() => {
              setStatus("all");
              setClassification("all");
              setOwner("all");
            }}
          >
            Clear filters
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          title={rooms.length === 0 ? "No accessible rooms" : "No rooms match these filters"}
          description={
            rooms.length === 0
              ? "You do not currently have access to any active data rooms."
              : "Try clearing filters or searching with a different term."
          }
          action={
            canCreate ? (
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                Create room
              </Button>
            ) : (
              <Link to="/app/admin/invitations" className="text-sm text-file-accent underline">
                Check invitations
              </Link>
            )
          }
        />
      ) : view === "list" ? (
        <div>
          <div className="mb-1 grid grid-cols-[minmax(0,1fr)_100px_90px_80px_80px_110px_100px_36px] gap-2 px-3 text-2xs font-medium uppercase tracking-wide text-muted-foreground">
            <div>Name</div>
            <div>Status</div>
            <div>Type</div>
            <div>Files</div>
            <div>People</div>
            <div>Readiness</div>
            <div>Expires</div>
            <div />
          </div>
          <ul className="space-y-0.5">
            {filtered.map((r) => {
              const docs = data.documents.filter((d) => d.roomId === r.id);
              const pub = docs.filter((d) => d.status === "Published").length;
              const members = data.memberships.filter((m) => m.roomId === r.id).length;
              const readiness = readinessOf(r, data);
              const manager = data.users.find((u) => u.id === r.managerId);
              const lastAct = data.activity.find((a) => a.roomId === r.id);
              return (
                <li key={r.id}>
                  <div className="group grid grid-cols-[minmax(0,1fr)_100px_90px_80px_80px_110px_100px_36px] items-center gap-2 rounded-xl px-3 py-2.5 transition-colors hover:bg-muted/50">
                    <Link to="/app/rooms/$roomId" params={{ roomId: r.id }} className="flex min-w-0 items-center gap-3">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-file-accent/10 text-file-accent">
                        <FolderOpen className="h-5 w-5" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium group-hover:text-file-accent">{r.name}</div>
                        <div className="mt-0.5 line-clamp-1 text-2xs text-muted-foreground">
                          {r.classification} · Owner {manager?.name}
                          {lastAct && ` · Active ${formatDistanceToNow(new Date(lastAct.at), { addSuffix: true })}`}
                        </div>
                      </div>
                    </Link>
                    <StatusPill tone={toneForStatus(r.status)}>{r.status}</StatusPill>
                    <div className="truncate text-2xs text-muted-foreground">{r.transactionType}</div>
                    <div className="flex items-center gap-1 text-xs tabular-nums text-muted-foreground">
                      <FileText className="h-3 w-3" />
                      {pub}/{docs.length}
                    </div>
                    <div className="flex items-center gap-1 text-xs tabular-nums text-muted-foreground">
                      <Users className="h-3 w-3" />
                      {members}
                    </div>
                    <div className="flex items-center gap-2">
                      <ReadinessBar value={readiness} className="h-1 w-14" />
                      <span className="text-2xs tabular-nums text-muted-foreground">{readiness}%</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(r.expiryDate), { addSuffix: true })}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => navigate({ to: "/app/rooms/$roomId", params: { roomId: r.id } })}>
                          Open room
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate({ to: "/app/rooms/$roomId/documents", params: { roomId: r.id } })}>
                          Browse files
                        </DropdownMenuItem>
                        {canCreate && (
                          <DropdownMenuItem
                            onClick={() => {
                              changeRoomStatus(r.id, "Paused");
                              toast.success("Room paused");
                            }}
                          >
                            Pause room
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => {
            const docs = data.documents.filter((d) => d.roomId === r.id);
            const pub = docs.filter((d) => d.status === "Published").length;
            const members = data.memberships.filter((m) => m.roomId === r.id).length;
            const readiness = readinessOf(r, data);
            return (
              <Link
                key={r.id}
                to="/app/rooms/$roomId"
                params={{ roomId: r.id }}
                className="group rounded-2xl border bg-card p-5 transition-colors hover:border-file-accent/35"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-file-accent/10 text-file-accent">
                    <FolderOpen className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <StatusPill tone={toneForStatus(r.status)}>{r.status}</StatusPill>
                </div>
                <div className="mt-4 text-sm font-semibold group-hover:text-file-accent">{r.name}</div>
                <div className="mt-1 text-2xs text-muted-foreground">{r.transactionType}</div>
                <div className="mt-1 line-clamp-2 text-xs text-muted-foreground">{r.purpose}</div>
                <div className="mt-4 flex items-center justify-between text-2xs text-muted-foreground">
                  <span>{pub}/{docs.length} docs</span>
                  <span>{members} people</span>
                  <span>{readiness}%</span>
                </div>
                <ReadinessBar value={readiness} className="mt-2 h-1" />
              </Link>
            );
          })}
        </div>
      )}

      <CreateRoomDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={(args) => {
          const room = createRoom({ ...args, managerId: me.id });
          toast.success(`Room “${room.name}” created`);
          setCreateOpen(false);
          navigate({ to: "/app/rooms/$roomId", params: { roomId: room.id } });
        }}
      />
    </div>
  );
}

function readinessOf(r: Room, data: ReturnType<typeof useData.getState>) {
  const docs = data.documents.filter((d) => d.roomId === r.id);
  const pub = docs.filter((d) => d.status === "Published").length;
  return docs.length ? Math.round((pub / docs.length) * 100) : 0;
}

function CreateRoomDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreate: (args: {
    name: string;
    purpose: string;
    transactionType: TransactionType;
    classification: Room["classification"];
  }) => void;
}) {
  const [name, setName] = useState("");
  const [purpose, setPurpose] = useState("");
  const [transactionType, setTransactionType] = useState<TransactionType>("M&A");
  const [classification, setClassification] = useState<Room["classification"]>("Confidential");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create data room</DialogTitle>
          <DialogDescription>Provision an isolated deal room. Status starts as Setup.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label className="text-xs">Room name</Label>
            <Input className="mt-1" value={name} onChange={(e) => setName(e.target.value)} placeholder="Project Horizon" />
          </div>
          <div>
            <Label className="text-xs">Purpose</Label>
            <Input className="mt-1" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Series C diligence" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Transaction type</Label>
              <select
                className="mt-1 h-9 w-full rounded-lg border bg-background px-2 text-sm"
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value as TransactionType)}
              >
                {["M&A", "Fundraising", "Project Finance", "Procurement", "Legal Review", "Partnership", "Grant", "Other"].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <Label className="text-xs">Classification</Label>
              <select
                className="mt-1 h-9 w-full rounded-lg border bg-background px-2 text-sm"
                value={classification}
                onChange={(e) => setClassification(e.target.value as Room["classification"])}
              >
                <option value="Internal">Internal</option>
                <option value="Confidential">Confidential</option>
                <option value="Restricted">Restricted</option>
              </select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button
            disabled={!name.trim()}
            onClick={() =>
              onCreate({
                name: name.trim(),
                purpose: purpose.trim() || "Confidential transaction workspace",
                transactionType,
                classification,
              })
            }
          >
            Create room
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
