import { createFileRoute } from "@tanstack/react-router";
import { useData, useCurrentUser, visibleDocuments } from "@/lib/store";
import { StatusPill } from "@/components/spx/StatusPill";
import { SectionHeader } from "@/components/spx/primitives";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { toast } from "sonner";
import { Shield, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/app/rooms/$roomId/permissions")({
  component: Perms,
});

function Perms() {
  const { roomId } = Route.useParams();
  const data = useData();
  const bulkGrant = useData((s) => s.bulkGrant);
  const templates = data.permissionTemplates;
  const room = data.rooms.find((r) => r.id === roomId)!;
  const orgs = data.organizations.filter((o) => room.organizations.includes(o.id));
  const docs = data.documents.filter((d) => d.roomId === roomId);

  const [orgId, setOrgId] = useState<string>(orgs[0]?.id ?? "");
  const [selUsers, setSelUsers] = useState<string[]>([]);
  const [selDocs, setSelDocs] = useState<string[]>([]);
  const [tpl, setTpl] = useState<string>("tpl-view-wm-dl");
  const [expires, setExpires] = useState<string>("");

  const orgUsers = data.users.filter((u) => u.orgId === orgId);
  const template = templates.find((t) => t.id === tpl);

  const apply = () => {
    if (selUsers.length === 0 || selDocs.length === 0) return toast.error("Select users and documents");
    bulkGrant({ userIds: selUsers, docIds: selDocs, templateId: tpl, expiresAt: expires || undefined });
    toast.success(`Access updated for ${selUsers.length} user(s) × ${selDocs.length} document(s)`);
    setSelUsers([]); setSelDocs([]);
  };

  return (
    <div className="space-y-6">
      <SectionHeader title="Permission templates" description="Reusable Deal Room permission profiles applied via bulk access assignment." />
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {templates.map((t) => (
          <div key={t.id} className="rounded-md border bg-card p-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-accent" />
              <div className="text-sm font-semibold">{t.name}</div>
            </div>
            <div className="mt-1 text-xs text-muted-foreground">{t.description}</div>
            <ul className="mt-2 space-y-0.5 text-2xs">
              <li>See: <b>{t.canSee ? "Granted" : "Denied"}</b></li>
              <li>View: <b>{t.canView ? "Granted" : "Denied"}</b></li>
              <li>Watermarked download: <b>{t.canDownload ? "Granted" : "Denied"}</b></li>
              <li>Clean download: <b>{t.canCleanDownload ? "Granted" : "Denied"}</b></li>
              <li>NDA required: <b>{t.ndaRequired ? "Yes" : "No"}</b> · Watermark: <b>{t.watermark ? "Yes" : "No"}</b> · Expiry required: <b>{t.expiryRequired ? "Yes" : "No"}</b></li>
            </ul>
          </div>
        ))}
      </div>

      <SectionHeader title="Bulk access assignment" description="Grant per-document access to users and organisations. Every bulk change is written to the audit log." />

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr_1fr]">
        <div className="rounded-md border bg-card p-3">
          <div className="text-2xs font-semibold uppercase tracking-wide text-muted-foreground">1. Target</div>
          <select className="mt-2 h-9 w-full rounded-sm border bg-surface px-2 text-xs" value={orgId} onChange={(e) => { setOrgId(e.target.value); setSelUsers([]); }}>
            {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
          <div className="mt-2 max-h-72 space-y-1 overflow-y-auto scroll-thin rounded-sm border bg-surface-2 p-2">
            {orgUsers.map((u) => (
              <label key={u.id} className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1 text-xs hover:bg-muted">
                <Checkbox checked={selUsers.includes(u.id)} onCheckedChange={(v) => setSelUsers(v ? [...selUsers, u.id] : selUsers.filter((x) => x !== u.id))} />
                <div>
                  <div className="font-medium">{u.name}</div>
                  <div className="text-2xs text-muted-foreground">{u.email}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-md border bg-card p-3">
          <div className="text-2xs font-semibold uppercase tracking-wide text-muted-foreground">2. Documents ({selDocs.length} selected)</div>
          <div className="mt-2 flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setSelDocs(docs.map((d) => d.id))}>Select all</Button>
            <Button size="sm" variant="outline" onClick={() => setSelDocs([])}>Clear</Button>
          </div>
          <div className="mt-2 max-h-72 space-y-1 overflow-y-auto scroll-thin rounded-sm border bg-surface-2 p-2">
            {docs.map((d) => {
              const f = data.folders.find((ff) => ff.id === d.folderId);
              return (
                <label key={d.id} className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1 text-xs hover:bg-muted">
                  <Checkbox checked={selDocs.includes(d.id)} onCheckedChange={(v) => setSelDocs(v ? [...selDocs, d.id] : selDocs.filter((x) => x !== d.id))} />
                  <div className="min-w-0">
                    <div className="line-clamp-1 font-medium">{f?.number} {d.name}</div>
                    <div className="text-2xs text-muted-foreground">{d.classification}</div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        <div className="rounded-md border bg-card p-3">
          <div className="text-2xs font-semibold uppercase tracking-wide text-muted-foreground">3. Template &amp; expiry</div>
          <select className="mt-2 h-9 w-full rounded-sm border bg-surface px-2 text-xs" value={tpl} onChange={(e) => setTpl(e.target.value)}>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <label className="mt-3 block text-2xs font-semibold uppercase tracking-wide text-muted-foreground">Expiry (optional)</label>
          <Input type="date" value={expires} onChange={(e) => setExpires(e.target.value)} className="mt-1" />

          <div className="mt-4 rounded-sm border bg-surface-2 p-3 text-xs">
            <div className="mb-1 font-semibold">Access Change Summary</div>
            <div className="grid grid-cols-2 gap-y-0.5 text-2xs">
              <span className="text-muted-foreground">Target organisation</span><span>{data.organizations.find((o) => o.id === orgId)?.name}</span>
              <span className="text-muted-foreground">Users affected</span><span>{selUsers.length}</span>
              <span className="text-muted-foreground">Documents affected</span><span>{selDocs.length}</span>
              <span className="text-muted-foreground">View access</span><span>{template?.canView ? "Granted" : "Denied"}</span>
              <span className="text-muted-foreground">Download</span><span>{template?.canDownload ? "Watermarked" : "Denied"}</span>
              <span className="text-muted-foreground">Clean download</span><span>{template?.canCleanDownload ? "Granted" : "Denied"}</span>
              <span className="text-muted-foreground">NDA required</span><span>{template?.ndaRequired ? "Yes" : "No"}</span>
              <span className="text-muted-foreground">Expiry</span><span>{expires || "—"}</span>
            </div>
            <Button size="sm" className="mt-3 w-full" onClick={apply}><ShieldCheck className="h-3.5 w-3.5" />Apply &amp; audit</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
