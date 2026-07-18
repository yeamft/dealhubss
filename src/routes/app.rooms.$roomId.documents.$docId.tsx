import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useData, useCurrentUser, useSession, effectivePermission } from "@/lib/store";
import { StatusPill, toneForStatus } from "@/components/spx/StatusPill";
import { SectionHeader, EmptyState } from "@/components/spx/primitives";
import { SecurityBanner } from "@/components/spx/SecurityBanner";
import { Watermark } from "@/components/spx/Watermark";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Download, Eye, History, Info, Activity as ActivityIcon, Lock, Printer, Maximize2, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/app/rooms/$roomId/documents/$docId")({
  component: DocDetail,
});

function DocDetail() {
  const { roomId, docId } = Route.useParams();
  const nav = useNavigate();
  const data = useData();
  const logActivity = useData((s) => s.logActivity);
  const me = useCurrentUser();
  const org = data.organizations.find((o) => o.id === me.orgId);
  const doc = data.documents.find((d) => d.id === docId);
  const ndaAccepted = useSession((s) => s.ndaAccepted);
  const trackDocView = useSession((s) => s.trackDocView);

  const [sessionLeft, setSessionLeft] = useState(18 * 60);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!doc) return;
    logActivity({ userId: me.id, orgId: org?.id, roomId, type: "doc.viewed", targetId: doc.id, targetLabel: doc.name, severity: "info" });
    trackDocView(doc.id, roomId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc?.id]);

  useEffect(() => {
    const t = setInterval(() => setSessionLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  if (!doc) return <EmptyState title="Document not found" description="This document may have been archived or you do not have permission to view it." />;

  const p = effectivePermission(me.id, doc, data);
  const folder = data.folders.find((f) => f.id === doc.folderId);
  const activity = data.activity.filter((a) => a.targetId === doc.id).slice(0, 20);
  const ndaRequired = p.ndaRequired && !ndaAccepted[`${me.id}:${roomId}`] && me.role === "external";

  const mm = String(Math.floor(sessionLeft / 60)).padStart(2, "0");
  const ss = String(sessionLeft % 60).padStart(2, "0");

  if (!p.canView) {
    return (
      <div className="mx-auto max-w-2xl">
        <SecurityBanner variant="critical">You do not have permission to view this document. Contact the room manager to request access.</SecurityBanner>
      </div>
    );
  }

  if (ndaRequired) {
    return (
      <div className="mx-auto max-w-2xl">
        <SecurityBanner variant="nda">This document is protected. You must review and accept the applicable NDA before continuing.</SecurityBanner>
        <div className="mt-4 flex gap-2">
          <Button onClick={() => nav({ to: "/app/nda/$roomId", params: { roomId } })}>Open NDA</Button>
          <Link to="/app/rooms/$roomId/documents" params={{ roomId }} className="text-sm text-muted-foreground underline self-center">Back to documents</Link>
        </div>
      </div>
    );
  }

  const download = (clean: boolean) => {
    if (clean && !p.canCleanDownload) return toast.error("Clean download denied by policy");
    if (!clean && !p.canDownload) return toast.error("Download denied by policy");
    logActivity({
      userId: me.id, orgId: org?.id, roomId,
      type: clean ? "doc.download.clean" : "doc.download.watermarked",
      targetId: doc.id, targetLabel: doc.name,
      severity: clean ? "warning" : "info",
    });
    toast.success(clean ? "Clean download issued (audited)" : "Watermarked download issued");
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
      <div className="min-w-0 space-y-3">
        {/* Viewer chrome */}
        <div className="flex items-center justify-between gap-3 rounded-t-md border border-b-0 bg-primary px-3 py-2 text-primary-foreground">
          <div className="flex items-center gap-2 text-xs">
            <Lock className="h-3.5 w-3.5" />
            <span className="font-semibold uppercase tracking-wide">{doc.classification} document</span>
            <span className="text-primary-foreground/60">·</span>
            <span>{doc.name} — v{doc.versions[doc.versions.length - 1].version}</span>
          </div>
          <div className="flex items-center gap-2 text-2xs">
            {p.watermark && <StatusPill tone="warning">Watermarked session</StatusPill>}
            {!p.canDownload && <StatusPill tone="restricted">View only</StatusPill>}
            {ndaAccepted[`${me.id}:${roomId}`] || me.role !== "external" ? <StatusPill tone="success">NDA verified</StatusPill> : null}
            <span className="tabular-nums text-primary-foreground/80">Session {mm}:{ss}</span>
          </div>
        </div>

        {/* Simulated viewer with watermark */}
        <div className="relative overflow-hidden rounded-b-md border bg-white text-black" style={{ minHeight: 560 }}>
          {p.watermark && <Watermark user={me.name} org={org?.name ?? ""} docId={doc.id} />}
          <div className="relative z-10 mx-auto max-w-2xl px-10 py-12 text-xs leading-relaxed">
            <div className="text-3xs uppercase tracking-widest text-slate-500">{folder?.number} · {folder?.name}</div>
            <h1 className="mt-2 text-lg font-semibold text-slate-900">{doc.name}</h1>
            <div className="mt-1 text-2xs text-slate-500">Version {doc.versions[doc.versions.length - 1].version} · Last updated {format(new Date(doc.updatedAt), "PPP")}</div>
            <hr className="my-5 border-slate-200" />
            <p className="text-slate-800">{doc.summary}</p>
            <p className="mt-3 text-slate-700">This is a simulated secure preview page of the document as it would render in the SPX Secure Viewer. Downloads, if permitted, will apply personalised watermarking with your identity, organisation, session timestamp, and document identifier. The viewer session automatically expires and every viewer event is written to the immutable audit log.</p>
            <div className="mt-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <p key={i} className="text-slate-700">
                  Section {page}.{i + 1} — {["Executive Summary", "Financial Position", "Contractual Framework", "Risk Register", "Compliance Notes"][i]}. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.
                </p>
              ))}
            </div>
            <div className="mt-8 border-t border-slate-200 pt-3 text-3xs text-slate-500">
              Page {page} of {doc.pages} · Document ID {doc.id}
            </div>
          </div>
        </div>

        {/* Viewer controls */}
        <div className="flex items-center justify-between rounded-md border bg-surface-2 px-3 py-2 text-xs">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => setPage((p) => Math.max(1, p - 1))}><ChevronLeft className="h-3.5 w-3.5" /></Button>
            <span className="tabular-nums text-muted-foreground">Page {page} / {doc.pages}</span>
            <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => setPage((p) => Math.min(doc.pages, p + 1))}><ChevronRight className="h-3.5 w-3.5" /></Button>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" className="h-7 px-2"><Maximize2 className="h-3.5 w-3.5" /></Button>
            <Button variant="ghost" size="sm" className="h-7 px-2" disabled={!p.canDownload} title={p.canDownload ? "" : "Print disabled by policy"}><Printer className="h-3.5 w-3.5" /></Button>
            <Button size="sm" className="h-7 px-2 text-xs" variant={p.canDownload ? "default" : "outline"} disabled={!p.canDownload} onClick={() => download(false)}><Download className="mr-1 h-3.5 w-3.5" />Watermarked</Button>
            <Button size="sm" className="h-7 px-2 text-xs" variant="outline" disabled={!p.canCleanDownload} onClick={() => download(true)}><Download className="mr-1 h-3.5 w-3.5" />Clean copy</Button>
          </div>
        </div>

        {!p.canDownload && <SecurityBanner variant="view-only">You may securely view this document. Downloading and printing are disabled.</SecurityBanner>}
        {p.canDownload && !p.canCleanDownload && <SecurityBanner variant="watermark">Your downloaded copy will include your identity, organisation, timestamp, and document ID.</SecurityBanner>}
        {p.expiresAt && <SecurityBanner variant="expiry">Your access to this data room expires on {format(new Date(p.expiresAt), "PPP")}.</SecurityBanner>}
      </div>

      {/* Right details panel (Dropbox pattern) */}
      <aside className="space-y-3">
        <Tabs defaultValue="details">
          <TabsList className="grid grid-cols-4 rounded-md border bg-card">
            <TabsTrigger value="details"><Info className="h-3.5 w-3.5" /></TabsTrigger>
            <TabsTrigger value="versions"><History className="h-3.5 w-3.5" /></TabsTrigger>
            <TabsTrigger value="activity"><ActivityIcon className="h-3.5 w-3.5" /></TabsTrigger>
            <TabsTrigger value="access"><Eye className="h-3.5 w-3.5" /></TabsTrigger>
          </TabsList>
          <TabsContent value="details" className="space-y-2 rounded-md border bg-card p-3 text-xs">
            <dl className="grid grid-cols-3 gap-x-3 gap-y-1.5">
              <dt className="text-muted-foreground">Name</dt><dd className="col-span-2 font-medium">{doc.name}</dd>
              <dt className="text-muted-foreground">Folder</dt><dd className="col-span-2">{folder?.number} {folder?.name}</dd>
              <dt className="text-muted-foreground">Class.</dt><dd className="col-span-2"><StatusPill tone={doc.classification === "Restricted" ? "restricted" : "nda"}>{doc.classification}</StatusPill></dd>
              <dt className="text-muted-foreground">Status</dt><dd className="col-span-2"><StatusPill tone={toneForStatus(doc.status)}>{doc.status}</StatusPill></dd>
              <dt className="text-muted-foreground">NDA</dt><dd className="col-span-2">{doc.ndaRequired ? "Required" : "Not required"}</dd>
              <dt className="text-muted-foreground">Watermark</dt><dd className="col-span-2">{doc.watermarkRequired ? "Required" : "Not required"}</dd>
              <dt className="text-muted-foreground">Pages</dt><dd className="col-span-2 tabular-nums">{doc.pages}</dd>
              <dt className="text-muted-foreground">Size</dt><dd className="col-span-2 tabular-nums">{(doc.versions[0].size / 1024).toFixed(0)} KB</dd>
              <dt className="text-muted-foreground">Updated</dt><dd className="col-span-2">{format(new Date(doc.updatedAt), "PP")}</dd>
              {doc.expiresAt && <><dt className="text-muted-foreground">Expires</dt><dd className="col-span-2">{format(new Date(doc.expiresAt), "PP")}</dd></>}
            </dl>
            <div className="flex flex-wrap gap-1 pt-1">
              {doc.tags.map((t) => <StatusPill key={t}>{t}</StatusPill>)}
            </div>
          </TabsContent>
          <TabsContent value="versions" className="rounded-md border bg-card p-2 text-xs">
            <ul className="divide-y">
              {[...doc.versions].reverse().map((v) => (
                <li key={v.version} className="flex items-start justify-between gap-2 py-2">
                  <div>
                    <div className="font-medium">Version {v.version} {v.superseded && <StatusPill tone="expired" className="ml-1">Superseded</StatusPill>}</div>
                    <div className="text-2xs text-muted-foreground">{data.users.find((u) => u.id === v.uploadedBy)?.name} · {format(new Date(v.uploadedAt), "PP")} · {(v.size / 1024).toFixed(0)} KB</div>
                    <div className="text-2xs text-muted-foreground italic">{v.changeNote}</div>
                    <div className="text-3xs text-muted-foreground mt-0.5">{v.views} views · {v.downloads} downloads</div>
                  </div>
                  <StatusPill tone={toneForStatus(v.status)}>{v.status}</StatusPill>
                </li>
              ))}
            </ul>
          </TabsContent>
          <TabsContent value="activity" className="rounded-md border bg-card p-2 text-xs">
            {activity.length === 0 && <div className="p-2 text-muted-foreground">No activity recorded yet.</div>}
            <ul className="divide-y">
              {activity.map((a) => {
                const u = data.users.find((uu) => uu.id === a.userId);
                return (
                  <li key={a.id} className="py-1.5">
                    <div className="font-medium">{u?.name}</div>
                    <div className="text-2xs text-muted-foreground">{a.type.replace(/\./g, " → ")} · {formatDistanceToNow(new Date(a.at), { addSuffix: true })}</div>
                  </li>
                );
              })}
            </ul>
          </TabsContent>
          <TabsContent value="access" className="rounded-md border bg-card p-3 text-xs space-y-1.5">
            <div className="flex justify-between"><span className="text-muted-foreground">Template</span><span>{p.templateName}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">See</span><span>{p.canSee ? "Granted" : "Denied"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">View</span><span>{p.canView ? "Granted" : "Denied"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Watermarked download</span><span>{p.canDownload ? "Granted" : "Denied"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Clean download</span><span>{p.canCleanDownload ? "Granted" : "Denied"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">NDA</span><span>{p.ndaRequired ? "Required" : "Not required"}</span></div>
            {p.expiresAt && <div className="flex justify-between"><span className="text-muted-foreground">Expires</span><span>{format(new Date(p.expiresAt), "PP")}</span></div>}
          </TabsContent>
        </Tabs>
      </aside>
    </div>
  );
}
