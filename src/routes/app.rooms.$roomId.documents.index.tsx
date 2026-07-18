import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  useData,
  useCurrentUser,
  useSession,
  visibleDocuments,
  effectivePermission,
  canManageRoom,
} from "@/lib/store";
import { StatusPill, toneForStatus } from "@/components/spx/StatusPill";
import { EmptyState } from "@/components/spx/primitives";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Search, ChevronRight, ChevronDown, Folder, FileText, Upload,
  LayoutGrid, List as ListIcon, Lock, Plus, MoreHorizontal,
  FileSpreadsheet, FileImage, File, Star, PanelRightClose, PanelRight,
  FolderPlus,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { UploadDialog } from "@/components/spx/UploadDialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import { toast } from "sonner";
import type { Document } from "@/lib/data/types";
import { useMediaQuery } from "@/hooks/use-media-query";

export const Route = createFileRoute("/app/rooms/$roomId/documents/")({
  component: Documents,
});

function fileIcon(ext: string) {
  const e = ext.toLowerCase();
  if (["xls", "xlsx", "csv"].includes(e)) return { Icon: FileSpreadsheet, color: "text-emerald-600 bg-emerald-50" };
  if (["png", "jpg", "jpeg", "gif", "webp"].includes(e)) return { Icon: FileImage, color: "text-violet-600 bg-violet-50" };
  if (["pdf"].includes(e)) return { Icon: FileText, color: "text-red-600 bg-red-50" };
  if (["doc", "docx"].includes(e)) return { Icon: FileText, color: "text-blue-600 bg-blue-50" };
  return { Icon: File, color: "text-muted-foreground bg-muted" };
}

function Documents() {
  const { roomId } = Route.useParams();
  const data = useData();
  const me = useCurrentUser();
  const navigate = useNavigate();
  const starred = useSession((s) => s.starredDocIds);
  const toggleStar = useSession((s) => s.toggleStarDoc);
  const createFolder = useData((s) => s.createFolder);
  const moveDocuments = useData((s) => s.moveDocuments);
  const publishDocs = useData((s) => s.publishDocs);
  const setDocStatus = useData((s) => s.setDocStatus);
  const folders = data.folders.filter((f) => f.roomId === roomId);
  const [openFolders, setOpen] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(folders.filter((f) => !f.parentId).map((f) => [f.id, true])),
  );
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [view, setView] = useState<"list" | "grid">("list");
  const [sort, setSort] = useState<"name" | "date" | "size">("name");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [folderDrawer, setFolderDrawer] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverFolderId, setDragOverFolderId] = useState<string | null>(null);
  const canManage = canManageRoom(me.role);
  const isXl = useMediaQuery("(min-width: 1280px)");

  const starDoc = (id: string, name?: string) => {
    const was = starred.includes(id);
    toggleStar(id);
    toast.success(was ? `Removed star from ${name ?? "document"}` : `Starred ${name ?? "document"}`);
  };

  const allDocs = useMemo(() => visibleDocuments(me.id, roomId, data), [me.id, roomId, data]);
  const filteredDocs = useMemo(() => {
    let d = allDocs;
    if (selectedFolder) d = d.filter((x) => x.folderId === selectedFolder);
    if (q) d = d.filter((x) => x.name.toLowerCase().includes(q.toLowerCase()));
    if (statusFilter !== "all") d = d.filter((x) => x.status === statusFilter);
    d = [...d].sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name)
        : sort === "date"
          ? +new Date(b.updatedAt) - +new Date(a.updatedAt)
          : b.versions[0].size - a.versions[0].size,
    );
    return d;
  }, [allDocs, selectedFolder, q, sort, statusFilter]);

  const selected = selectedFolder ? folders.find((f) => f.id === selectedFolder) : null;
  const parent = selected?.parentId ? folders.find((f) => f.id === selected.parentId) : null;
  const childFolders = useMemo(() => {
    if (selectedFolder) return folders.filter((f) => f.parentId === selectedFolder);
    return folders.filter((f) => !f.parentId);
  }, [folders, selectedFolder]);

  const detailDoc = detailId ? allDocs.find((d) => d.id === detailId) : null;
  const detailPerm = detailDoc ? effectivePermission(me.id, detailDoc, data) : null;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const selectAll = () => {
    if (selectedIds.length === filteredDocs.length) setSelectedIds([]);
    else setSelectedIds(filteredDocs.map((d) => d.id));
  };

  const onCreateFolder = () => {
    const name = window.prompt("Folder name");
    if (!name?.trim()) return;
    const number = selected
      ? `${selected.number}.${String(childFolders.length + 1).padStart(2, "0")}`
      : `${String(folders.filter((f) => !f.parentId).length + 1).padStart(2, "0")}`;
    createFolder({ roomId, parentId: selectedFolder, name: name.trim(), number });
    toast.success(`Folder “${name.trim()}” created`);
  };

  const FolderTree = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b px-3 py-2.5">
        <span className="text-xs font-semibold">Folders</span>
        {canManage && (
          <Button variant="ghost" size="sm" className="h-7 gap-1 px-2 text-2xs" onClick={onCreateFolder}>
            <FolderPlus className="h-3 w-3" /> New
          </Button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto scroll-thin p-2">
        <SidebarItem
          active={!selectedFolder}
          onClick={() => setSelectedFolder(null)}
          icon={<Folder className="h-4 w-4 text-file-accent" fill="currentColor" fillOpacity={0.15} />}
          label="All files"
          count={allDocs.length}
        />
        {folders.filter((f) => !f.parentId).map((top) => {
          const kids = folders.filter((f) => f.parentId === top.id);
          const isOpen = openFolders[top.id];
          const topDocs = allDocs.filter(
            (d) => d.folderId === top.id || kids.some((k) => k.id === d.folderId),
          ).length;
          return (
              <div
                key={top.id}
                className={cn("rounded-lg", dragOverFolderId === top.id && "drag-over-ring")}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverFolderId(top.id);
                }}
                onDragLeave={() => setDragOverFolderId((id) => (id === top.id ? null : id))}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverFolderId(null);
                  if (draggingId) {
                    moveDocuments([draggingId, ...selectedIds.filter((id) => id !== draggingId)], top.id);
                    toast.success("Moved to folder", {
                      action: {
                        label: "OK",
                        onClick: () => undefined,
                      },
                    });
                    setDraggingId(null);
                  }
                }}
              >
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() => setOpen({ ...openFolders, [top.id]: !isOpen })}
                  className="grid h-7 w-6 shrink-0 place-items-center text-muted-foreground"
                >
                  {kids.length > 0 ? (
                    isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />
                  ) : (
                    <span className="h-3.5 w-3.5" />
                  )}
                </button>
                <SidebarItem
                  className="flex-1"
                  active={selectedFolder === top.id}
                  onClick={() => setSelectedFolder(top.id)}
                  icon={
                    <Folder
                      className={cn("h-4 w-4", top.restricted ? "text-restricted" : "text-file-accent")}
                      fill="currentColor"
                      fillOpacity={0.15}
                    />
                  }
                  label={`${top.number} ${top.name}`}
                  count={topDocs}
                />
              </div>
              {isOpen &&
                kids.map((k) => (
                  <div
                    key={k.id}
                    className={cn("ml-5 flex items-center rounded-lg", dragOverFolderId === k.id && "drag-over-ring")}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverFolderId(k.id);
                    }}
                    onDragLeave={() => setDragOverFolderId((id) => (id === k.id ? null : id))}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOverFolderId(null);
                      if (draggingId) {
                        moveDocuments([draggingId], k.id);
                        toast.success("Moved to folder");
                        setDraggingId(null);
                      }
                    }}
                  >
                    <span className="w-6" />
                    <SidebarItem
                      className="flex-1"
                      active={selectedFolder === k.id}
                      onClick={() => setSelectedFolder(k.id)}
                      icon={
                        <Folder className="h-3.5 w-3.5 text-file-accent" fill="currentColor" fillOpacity={0.12} />
                      }
                      label={`${k.number} ${k.name}`}
                      trailing={k.ndaRequired ? <Lock className="h-3 w-3 text-[color:var(--nda)]" /> : null}
                    />
                  </div>
                ))}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="-m-6 grid min-h-[calc(100vh-14rem)] lg:grid-cols-[240px_minmax(0,1fr)_minmax(280px,320px)]">
      <aside className="hidden border-r bg-surface lg:block">{FolderTree}</aside>

      <Sheet open={folderDrawer} onOpenChange={setFolderDrawer}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Folders</SheetTitle>
          </SheetHeader>
          {FolderTree}
        </SheetContent>
      </Sheet>

      {/* Center pane */}
      <div className="flex min-w-0 flex-col border-r bg-background">
        <div className="flex flex-wrap items-center gap-2 border-b bg-surface px-4 py-2.5">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 lg:hidden"
            onClick={() => setFolderDrawer(true)}
          >
            Folders
          </Button>
          <nav className="flex min-w-0 flex-1 items-center gap-1 text-sm">
            <button
              type="button"
              onClick={() => setSelectedFolder(null)}
              className={cn(!selected ? "font-semibold" : "text-muted-foreground hover:text-file-accent")}
            >
              Files
            </button>
            {parent && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
                <button type="button" onClick={() => setSelectedFolder(parent.id)} className="truncate text-muted-foreground hover:text-file-accent">
                  {parent.name}
                </button>
              </>
            )}
            {selected && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
                <span className="truncate font-semibold">{selected.name}</span>
              </>
            )}
          </nav>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex w-44 items-center gap-2 rounded-lg border bg-background px-2">
              <Search className="h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search…"
                className="h-8 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
              />
            </div>
            <select
              className="h-8 rounded-lg border bg-background px-2 text-xs"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="Draft">Draft</option>
              <option value="In Review">In Review</option>
              <option value="Published">Published</option>
              <option value="Restricted">Restricted</option>
            </select>
            <select
              className="h-8 rounded-lg border bg-background px-2 text-xs"
              value={sort}
              onChange={(e) => setSort(e.target.value as "name" | "date" | "size")}
            >
              <option value="name">Name</option>
              <option value="date">Modified</option>
              <option value="size">Size</option>
            </select>
            <div className="flex overflow-hidden rounded-lg border">
              <button type="button" className={cn("grid h-8 w-8 place-items-center", view === "list" && "bg-muted")} onClick={() => setView("list")}>
                <ListIcon className="h-3.5 w-3.5" />
              </button>
              <button type="button" className={cn("grid h-8 w-8 place-items-center", view === "grid" && "bg-muted")} onClick={() => setView("grid")}>
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="hidden h-8 w-8 p-0 xl:inline-flex"
              onClick={() => setPanelOpen((p) => !p)}
              aria-label="Toggle details panel"
            >
              {panelOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRight className="h-4 w-4" />}
            </Button>
            {canManage && (
              <Button size="sm" className="h-8 gap-1.5 rounded-lg" onClick={() => setUploadOpen(true)}>
                <Upload className="h-3.5 w-3.5" /> Upload
              </Button>
            )}
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2 border-b bg-file-accent/5 px-4 py-2 text-xs">
            <span className="font-medium">{selectedIds.length} selected</span>
            {canManage && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7"
                  onClick={() => {
                    publishDocs(selectedIds);
                    toast.success(`Published ${selectedIds.length} documents`, {
                      action: { label: "Undo", onClick: () => selectedIds.forEach((id) => setDocStatus(id, "Draft")) },
                    });
                    setSelectedIds([]);
                  }}
                >
                  Publish
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7"
                  onClick={() => {
                    const target = window.prompt("Move to folder id (use folder tree drop instead)", selectedFolder ?? "");
                    if (target) {
                      moveDocuments(selectedIds, target);
                      toast.success("Documents moved");
                      setSelectedIds([]);
                    }
                  }}
                >
                  Move
                </Button>
              </>
            )}
            <Button size="sm" variant="ghost" className="h-7" onClick={() => setSelectedIds([])}>
              Clear
            </Button>
          </div>
        )}

        <div
          className="flex-1 overflow-y-auto scroll-thin p-3"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.length && canManage) {
              setUploadOpen(true);
              toast.message("Use the upload dialog to classify and place files.");
            }
          }}
        >
          {childFolders.length > 0 && !q && (
            <div className="mb-3">
              <div className="mb-1.5 px-2 text-2xs font-semibold uppercase tracking-wide text-muted-foreground">Folders</div>
              <div className="space-y-0.5">
                {childFolders.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedFolder(f.id)}
                    className="group flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-muted/50"
                  >
                    <Folder className="h-8 w-8 text-file-accent" fill="currentColor" fillOpacity={0.18} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium group-hover:text-file-accent">{f.name}</div>
                      <div className="text-2xs text-muted-foreground">{f.number}</div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredDocs.length === 0 && childFolders.length === 0 ? (
            <EmptyState
              title="This folder does not contain documents yet"
              description="Upload files or create a subfolder to begin organizing the diligence index."
              action={
                canManage ? (
                  <div className="flex gap-2">
                    <Button size="sm" className="rounded-lg gap-1.5" onClick={() => setUploadOpen(true)}>
                      <Upload className="h-3.5 w-3.5" /> Upload Documents
                    </Button>
                    <Button size="sm" variant="outline" className="rounded-lg gap-1.5" onClick={onCreateFolder}>
                      <Plus className="h-3.5 w-3.5" /> Create Folder
                    </Button>
                  </div>
                ) : undefined
              }
            />
          ) : filteredDocs.length === 0 ? (
            <p className="px-2 py-8 text-center text-sm text-muted-foreground">No files match your search or filters.</p>
          ) : view === "list" ? (
            <div>
              <div className="mb-1 grid grid-cols-[28px_minmax(0,1fr)_100px_90px_80px_36px] items-center gap-2 px-2 text-2xs font-medium uppercase tracking-wide text-muted-foreground">
                <Checkbox
                  checked={selectedIds.length === filteredDocs.length && filteredDocs.length > 0}
                  onCheckedChange={selectAll}
                  aria-label="Select all"
                />
                <div>Name</div>
                <div>Status</div>
                <div>Access</div>
                <div>Modified</div>
                <div />
              </div>
              <ul className="space-y-0.5">
                {filteredDocs.map((d) => (
                  <DocRow
                    key={d.id}
                    doc={d}
                    roomId={roomId}
                    folderNumber={folders.find((f) => f.id === d.folderId)?.number}
                    selected={selectedIds.includes(d.id)}
                    active={detailId === d.id}
                    starred={starred.includes(d.id)}
                    onSelect={() => toggleSelect(d.id)}
                    onOpen={() => {
                      setDetailId(d.id);
                      setPanelOpen(true);
                    }}
                    onPreview={() =>
                      navigate({ to: "/app/rooms/$roomId/documents/$docId", params: { roomId, docId: d.id } })
                    }
                    onStar={() => starDoc(d.id, d.name)}
                    onDragStart={() => setDraggingId(d.id)}
                    onDragEnd={() => {
                      setDraggingId(null);
                      setDragOverFolderId(null);
                    }}
                    canManage={canManage}
                    onPublish={() => {
                      publishDocs([d.id]);
                      toast.success("Document published");
                    }}
                  />
                ))}
              </ul>
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {filteredDocs.map((d) => {
                const { Icon, color } = fileIcon(d.ext);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setDetailId(d.id);
                      setPanelOpen(true);
                    }}
                    onDoubleClick={() =>
                      navigate({ to: "/app/rooms/$roomId/documents/$docId", params: { roomId, docId: d.id } })
                    }
                    className={cn(
                      "rounded-xl border bg-card p-4 text-left transition-colors hover:border-file-accent/40",
                      detailId === d.id && "border-file-accent/50 bg-file-accent/5",
                    )}
                  >
                    <div className={cn("grid h-10 w-10 place-items-center rounded-xl", color)}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="mt-3 line-clamp-2 text-sm font-medium">{d.name}</div>
                    <div className="mt-1 text-2xs text-muted-foreground">
                      .{d.ext} · v{d.versions.at(-1)?.version}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right details panel — desktop */}
      {panelOpen && (
        <aside className="hidden flex-col border-l bg-surface xl:flex">
          <div key={detailDoc?.id ?? "empty"} className="flex h-full flex-col animate-panel-in">
          {detailDoc && detailPerm ? (
            <DetailsPanel
              doc={detailDoc}
              roomId={roomId}
              perm={detailPerm}
              starred={starred.includes(detailDoc.id)}
              onStar={() => starDoc(detailDoc.id, detailDoc.name)}
              onPreview={() =>
                navigate({
                  to: "/app/rooms/$roomId/documents/$docId",
                  params: { roomId, docId: detailDoc.id },
                })
              }
              canManage={canManage}
              onPublish={() => {
                publishDocs([detailDoc.id]);
                toast.success("Document published", {
                  action: {
                    label: "Undo",
                    onClick: () => setDocStatus(detailDoc.id, "Draft"),
                  },
                });
              }}
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <FileText className="h-8 w-8 text-muted-foreground/40" />
              <p className="mt-3 text-sm font-medium">Select a document</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Click a file to see metadata, permissions, and actions. Double-click to open the secure viewer.
              </p>
            </div>
          )}
          </div>
        </aside>
      )}

      {/* Mobile / tablet details sheet */}
      <Sheet open={!!detailDoc && !isXl} onOpenChange={(o) => { if (!o) setDetailId(null); }}>
        <SheetContent className="w-full p-0 sm:max-w-md">
          {detailDoc && detailPerm && (
            <DetailsPanel
              doc={detailDoc}
              roomId={roomId}
              perm={detailPerm}
              starred={starred.includes(detailDoc.id)}
              onStar={() => starDoc(detailDoc.id, detailDoc.name)}
              onPreview={() => {
                setDetailId(null);
                navigate({
                  to: "/app/rooms/$roomId/documents/$docId",
                  params: { roomId, docId: detailDoc.id },
                });
              }}
              canManage={canManage}
              onPublish={() => {
                publishDocs([detailDoc.id]);
                toast.success("Document published", {
                  action: {
                    label: "Undo",
                    onClick: () => setDocStatus(detailDoc.id, "Draft"),
                  },
                });
              }}
            />
          )}
        </SheetContent>
      </Sheet>

      <UploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        roomId={roomId}
        defaultFolderId={selectedFolder}
      />
    </div>
  );
}

function DocRow({
  doc,
  roomId,
  folderNumber,
  selected,
  active,
  starred,
  onSelect,
  onOpen,
  onPreview,
  onStar,
  onDragStart,
  onDragEnd,
  canManage,
  onPublish,
}: {
  doc: Document;
  roomId: string;
  folderNumber?: string;
  selected: boolean;
  active: boolean;
  starred: boolean;
  onSelect: () => void;
  onOpen: () => void;
  onPreview: () => void;
  onStar: () => void;
  onDragStart: () => void;
  onDragEnd?: () => void;
  canManage: boolean;
  onPublish: () => void;
}) {
  const data = useData();
  const me = useCurrentUser();
  const p = effectivePermission(me.id, doc, data);
  const { Icon, color } = fileIcon(doc.ext);

  return (
    <li
      draggable={canManage}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={cn(
        "group interactive-row grid grid-cols-[28px_minmax(0,1fr)_100px_90px_80px_36px] items-center gap-2 rounded-lg px-2 py-1.5",
        active ? "bg-file-accent/8" : "hover:bg-muted/50",
      )}
    >
      <Checkbox checked={selected} onCheckedChange={onSelect} aria-label={`Select ${doc.name}`} />
      <button type="button" className="flex min-w-0 items-center gap-2.5 text-left" onClick={onOpen} onDoubleClick={onPreview}>
        <div className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg", color)}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-medium">
            {folderNumber && <span className="mr-1 text-2xs tabular-nums text-muted-foreground">{folderNumber}</span>}
            {doc.name}
            <span className="ml-1 text-2xs uppercase text-muted-foreground">.{doc.ext}</span>
            {starred && <Star className="ml-1 inline h-3 w-3 fill-amber-400 text-amber-400" />}
          </div>
          <div className="text-2xs text-muted-foreground">
            v{doc.versions.at(-1)?.version} · {(doc.versions[0].size / 1024).toFixed(0)} KB
            {doc.ndaRequired && <Lock className="ml-1 inline h-2.5 w-2.5 text-[color:var(--nda)]" />}
          </div>
        </div>
      </button>
      <StatusPill tone={toneForStatus(doc.status)}>{doc.status}</StatusPill>
      <div className="truncate text-2xs text-muted-foreground" title={p.summary}>
        {p.canCleanDownload ? "Clean DL" : p.canDownload ? "Watermark" : p.canView ? "View only" : "Listed"}
      </div>
      <div className="text-2xs text-muted-foreground">
        {formatDistanceToNow(new Date(doc.updatedAt), { addSuffix: true })}
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onPreview}>Open secure viewer</DropdownMenuItem>
          <DropdownMenuItem onClick={onOpen}>View details</DropdownMenuItem>
          <DropdownMenuItem onClick={onStar}>{starred ? "Unstar" : "Star"}</DropdownMenuItem>
          {canManage && doc.status !== "Published" && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onPublish}>Publish</DropdownMenuItem>
            </>
          )}
          {!p.canDownload && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled>
                Download disabled by this room’s security policy. You may view securely online.
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
}

function DetailsPanel({
  doc,
  roomId,
  perm,
  starred,
  onStar,
  onPreview,
  canManage,
  onPublish,
}: {
  doc: Document;
  roomId: string;
  perm: ReturnType<typeof effectivePermission>;
  starred: boolean;
  onStar: () => void;
  onPreview: () => void;
  canManage: boolean;
  onPublish: () => void;
}) {
  const { Icon, color } = fileIcon(doc.ext);
  return (
    <div className="flex h-full flex-col">
      <div className="border-b px-4 py-4">
        <div className={cn("grid h-12 w-12 place-items-center rounded-xl", color)}>
          <Icon className="h-6 w-6" />
        </div>
        <h2 className="mt-3 text-sm font-semibold leading-snug">{doc.name}</h2>
        <div className="mt-1 flex flex-wrap gap-1.5">
          <StatusPill tone={toneForStatus(doc.status)}>{doc.status}</StatusPill>
          <StatusPill tone={doc.classification === "Restricted" ? "restricted" : "nda"}>
            {doc.classification}
          </StatusPill>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" className="h-8 rounded-lg" onClick={onPreview} disabled={!perm.canView}>
            {perm.canView ? "Preview" : "No view access"}
          </Button>
          <Button size="sm" variant="outline" className="h-8 rounded-lg" onClick={onStar}>
            <Star className={cn("mr-1 h-3.5 w-3.5", starred && "fill-amber-400 text-amber-400")} />
            {starred ? "Starred" : "Star"}
          </Button>
          {canManage && doc.status !== "Published" && (
            <Button size="sm" variant="outline" className="h-8 rounded-lg" onClick={onPublish}>
              Publish
            </Button>
          )}
        </div>
        {!perm.canDownload && perm.canView && (
          <p className="mt-3 rounded-lg bg-muted/60 px-2.5 py-2 text-2xs text-muted-foreground">
            Download is disabled by this room’s security policy. You may view this document securely online.
          </p>
        )}
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto scroll-thin px-4 py-4 text-sm">
        <div>
          <div className="overline-label">Description</div>
          <p className="mt-1 text-xs text-muted-foreground">{doc.summary}</p>
        </div>
        <div>
          <div className="overline-label">Your access</div>
          <p className="mt-1 text-xs">{perm.summary}</p>
          <p className="mt-1 text-2xs text-muted-foreground">Template: {perm.templateName}</p>
        </div>
        <dl className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <dt className="text-muted-foreground">Version</dt>
            <dd className="font-medium">v{doc.versions.at(-1)?.version}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Size</dt>
            <dd className="font-medium">{(doc.versions[0].size / 1024).toFixed(0)} KB</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Pages</dt>
            <dd className="font-medium">{doc.pages}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">NDA</dt>
            <dd className="font-medium">{doc.ndaRequired ? "Required" : "Not required"}</dd>
          </div>
        </dl>
        <div>
          <div className="overline-label">Version history</div>
          <ul className="mt-2 space-y-2">
            {[...doc.versions].reverse().map((v) => (
              <li key={v.version} className="rounded-lg border bg-card px-2.5 py-2 text-2xs">
                <div className="font-medium">v{v.version} · {v.status}</div>
                <div className="text-muted-foreground">{v.changeNote}</div>
              </li>
            ))}
          </ul>
        </div>
        <Link
          to="/app/rooms/$roomId/documents/$docId"
          params={{ roomId, docId: doc.id }}
          className="inline-flex text-xs text-file-accent hover:underline"
        >
          Open full document workspace →
        </Link>
      </div>
    </div>
  );
}

function SidebarItem({
  active,
  onClick,
  icon,
  label,
  count,
  trailing,
  className,
}: {
  active?: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
  count?: number;
  trailing?: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition-colors",
        active ? "bg-file-accent/10 font-medium text-file-accent" : "hover:bg-muted/60",
        className,
      )}
    >
      <span className="shrink-0">{icon}</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {trailing}
      {typeof count === "number" && (
        <span className={cn("text-2xs tabular-nums", active ? "text-file-accent/70" : "text-muted-foreground")}>
          {count}
        </span>
      )}
    </button>
  );
}
