import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState, useCallback } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import {
  useData,
  useSession,
  useCurrentUser,
  visibleRooms,
  visibleDocuments,
  canAccessAdmin,
  canManageRoom,
} from "@/lib/store";
import {
  Home,
  FolderLock,
  Users,
  ShieldAlert,
  ScrollText,
  FileText,
  Search,
  UserRound,
  Upload,
  MessageSquare,
  ListChecks,
  FolderPlus,
} from "lucide-react";
import { StatusPill, toneForStatus } from "@/components/spx/StatusPill";
import { toast } from "sonner";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const me = useCurrentUser();
  const data = useData();
  const setUser = useSession((s) => s.setUser);
  const createFolder = useData((s) => s.createFolder);

  const rooms = useMemo(() => visibleRooms(me.id, data), [me.id, data]);
  const docs = useMemo(
    () => rooms.flatMap((r) => visibleDocuments(me.id, r.id, data)),
    [me.id, rooms, data],
  );

  const nav = useMemo(() => {
    const items = [
      { to: "/app", label: "Dashboard", icon: Home },
      { to: "/app/rooms", label: "Data Rooms", icon: FolderLock },
      { to: "/app/admin/invitations", label: "Invitations", icon: Users },
    ];
    if (canAccessAdmin(me.role)) {
      items.push(
        { to: "/app/admin/users", label: "User Management", icon: Users },
        { to: "/app/admin/security", label: "Security Center", icon: ShieldAlert },
        { to: "/app/admin/audit", label: "Audit Log", icon: ScrollText },
      );
    }
    return items;
  }, [me.role]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const run = useCallback((fn: () => void) => {
    setOpen(false);
    fn();
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mx-auto flex w-full max-w-lg items-center gap-2 rounded-lg border bg-surface-2 px-3 py-2 text-xs text-muted-foreground transition-colors hover:border-ring/40 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="truncate">Search rooms, documents, requests…</span>
        <kbd className="ml-auto hidden rounded border bg-background px-1.5 py-px text-3xs font-medium sm:inline">
          Ctrl K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search rooms, documents, people, or run a command…" />
        <CommandList className="max-h-[420px]">
          <CommandEmpty>No results found for your persona.</CommandEmpty>

          <CommandGroup heading="Go to">
            {nav.map((n) => (
              <CommandItem
                key={n.to}
                value={`nav ${n.label}`}
                onSelect={() => run(() => navigate({ to: n.to as "/app" }))}
              >
                <n.icon className="text-muted-foreground" />
                <span>{n.label}</span>
              </CommandItem>
            ))}
          </CommandGroup>

          {canManageRoom(me.role) && rooms[0] && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Actions">
                <CommandItem
                  value="upload files"
                  onSelect={() =>
                    run(() => {
                      navigate({ to: "/app/rooms/$roomId/documents", params: { roomId: rooms[0].id } });
                      toast.message("Open Upload in the Files toolbar to start the guided workflow.");
                    })
                  }
                >
                  <Upload className="text-muted-foreground" />
                  Upload files
                </CommandItem>
                <CommandItem
                  value="create folder"
                  onSelect={() =>
                    run(() => {
                      const room = rooms[0];
                      const name = window.prompt("New folder name");
                      if (!name?.trim()) return;
                      createFolder({
                        roomId: room.id,
                        parentId: null,
                        name: name.trim(),
                        number: "99",
                      });
                      toast.success(`Folder created in ${room.name}`);
                      navigate({ to: "/app/rooms/$roomId/documents", params: { roomId: room.id } });
                    })
                  }
                >
                  <FolderPlus className="text-muted-foreground" />
                  Create folder
                </CommandItem>
                <CommandItem
                  value="create request"
                  onSelect={() =>
                    run(() =>
                      navigate({ to: "/app/rooms/$roomId/requests", params: { roomId: rooms[0].id } }),
                    )
                  }
                >
                  <ListChecks className="text-muted-foreground" />
                  Open requests
                </CommandItem>
                <CommandItem
                  value="ask question qa"
                  onSelect={() =>
                    run(() => navigate({ to: "/app/rooms/$roomId/qa", params: { roomId: rooms[0].id } }))
                  }
                >
                  <MessageSquare className="text-muted-foreground" />
                  Open Q&A
                </CommandItem>
              </CommandGroup>
            </>
          )}

          <CommandSeparator />

          <CommandGroup heading="Data rooms">
            {rooms.map((r) => (
              <CommandItem
                key={r.id}
                value={`room ${r.name} ${r.purpose} ${r.transactionType}`}
                onSelect={() =>
                  run(() => navigate({ to: "/app/rooms/$roomId", params: { roomId: r.id } }))
                }
              >
                <FolderLock className="text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <div className="truncate">{r.name}</div>
                  <div className="truncate text-2xs text-muted-foreground">
                    {r.transactionType} · {r.purpose}
                  </div>
                </div>
                <StatusPill tone={toneForStatus(r.status)}>{r.status}</StatusPill>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Documents">
            {docs.slice(0, 40).map((d) => {
              const room = rooms.find((r) => r.id === d.roomId);
              return (
                <CommandItem
                  key={d.id}
                  value={`doc ${d.name} ${d.tags.join(" ")} ${room?.name ?? ""}`}
                  onSelect={() =>
                    run(() =>
                      navigate({
                        to: "/app/rooms/$roomId/documents/$docId",
                        params: { roomId: d.roomId, docId: d.id },
                      }),
                    )
                  }
                >
                  <FileText className="text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate">{d.name}</div>
                    <div className="truncate text-2xs text-muted-foreground">
                      {room?.name} · {d.ext.toUpperCase()} · {d.classification}
                    </div>
                  </div>
                </CommandItem>
              );
            })}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Switch persona (demo)">
            {data.users.map((u) => {
              const org = data.organizations.find((o) => o.id === u.orgId);
              return (
                <CommandItem
                  key={u.id}
                  value={`persona ${u.name} ${org?.name ?? ""} ${u.role}`}
                  onSelect={() => run(() => setUser(u.id))}
                >
                  <UserRound className="text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate">{u.name}</div>
                    <div className="truncate text-2xs text-muted-foreground">{org?.name}</div>
                  </div>
                  <CommandShortcut className="capitalize">{u.role}</CommandShortcut>
                </CommandItem>
              );
            })}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
