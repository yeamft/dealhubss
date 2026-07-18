import { createFileRoute } from "@tanstack/react-router";
import { useData } from "@/lib/store";
import { StatusPill, toneForStatus } from "@/components/spx/StatusPill";
import { SectionHeader } from "@/components/spx/primitives";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Copy, Plus, RefreshCw, Ban, Clock } from "lucide-react";
import { useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/app/admin/invitations")({
  component: Invitations,
});

function Invitations() {
  const data = useData();
  const invitations = data.invitations;
  const update = useData((s) => s.updateInvitation);
  const create = useData((s) => s.createInvitation);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ email: "", name: "", orgId: "org-horizon", roomId: "r-horizon", role: "external" as const, templateId: "tpl-view-wm-dl", ndaRequired: true });

  return (
    <div className="space-y-4 p-6">
      <SectionHeader
        title="Invitation Center"
        description="External access always begins with a specific invitation. Tokens are time-bound and single-use."
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button size="sm"><Plus className="h-3.5 w-3.5" />New invitation</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create invitation</DialogTitle></DialogHeader>
              <div className="grid gap-3 text-sm">
                <div><label className="text-2xs uppercase text-muted-foreground">Name</label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div><label className="text-2xs uppercase text-muted-foreground">Email</label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-2xs uppercase text-muted-foreground">Organisation</label>
                    <select className="mt-1 h-9 w-full rounded-sm border bg-surface px-2" value={form.orgId} onChange={(e) => setForm({ ...form, orgId: e.target.value })}>
                      {data.organizations.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-2xs uppercase text-muted-foreground">Data room</label>
                    <select className="mt-1 h-9 w-full rounded-sm border bg-surface px-2" value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })}>
                      {data.rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-2xs uppercase text-muted-foreground">Template</label>
                    <select className="mt-1 h-9 w-full rounded-sm border bg-surface px-2" value={form.templateId} onChange={(e) => setForm({ ...form, templateId: e.target.value })}>
                      {data.permissionTemplates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-2xs uppercase text-muted-foreground">NDA required</label>
                    <select className="mt-1 h-9 w-full rounded-sm border bg-surface px-2" value={form.ndaRequired ? "yes" : "no"} onChange={(e) => setForm({ ...form, ndaRequired: e.target.value === "yes" })}>
                      <option value="yes">Yes</option><option value="no">No</option>
                    </select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => { if (!form.email || !form.name) return toast.error("Fill in name & email"); create({ ...form, sentById: "u-mgr", expiresAt: new Date(Date.now() + 7 * 86400000).toISOString() }); setOpen(false); toast.success("Invitation sent"); }}>Send invitation</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />
      <div className="overflow-hidden rounded-md border">
        <table className="w-full text-xs">
          <thead className="bg-surface-2 text-2xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-2 text-left font-medium">Invitee</th>
              <th className="px-3 py-2 text-left font-medium">Organisation</th>
              <th className="px-3 py-2 text-left font-medium">Room</th>
              <th className="px-3 py-2 text-left font-medium">Role</th>
              <th className="px-3 py-2 text-left font-medium">Sent</th>
              <th className="px-3 py-2 text-left font-medium">Expiry</th>
              <th className="px-3 py-2 text-left font-medium">Status</th>
              <th className="px-3 py-2 text-left font-medium">NDA</th>
              <th className="px-3 py-2 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {invitations.map((i) => {
              const org = data.organizations.find((o) => o.id === i.orgId);
              const room = data.rooms.find((r) => r.id === i.roomId);
              return (
                <tr key={i.id} className="border-t">
                  <td className="px-3 py-2"><div className="font-medium">{i.name}</div><div className="text-2xs text-muted-foreground">{i.email}</div></td>
                  <td className="px-3 py-2 text-muted-foreground">{org?.name}</td>
                  <td className="px-3 py-2 text-muted-foreground">{room?.name}</td>
                  <td className="px-3 py-2"><StatusPill>{i.role}</StatusPill></td>
                  <td className="px-3 py-2 text-muted-foreground">{formatDistanceToNow(new Date(i.sentAt), { addSuffix: true })}</td>
                  <td className="px-3 py-2 text-muted-foreground">{format(new Date(i.expiresAt), "PP")}</td>
                  <td className="px-3 py-2"><StatusPill tone={toneForStatus(i.status)}>{i.status}</StatusPill></td>
                  <td className="px-3 py-2">{i.ndaRequired ? <StatusPill tone="nda">Required</StatusPill> : "—"}</td>
                  <td className="px-3 py-2 text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" className="h-6 px-1.5" title="Copy secure link" onClick={() => { navigator.clipboard?.writeText(`${window.location.origin}/app/invite/${i.token}`); toast.success("Secure link copied"); }}><Copy className="h-3.5 w-3.5" /></Button>
                      <Button size="sm" variant="ghost" className="h-6 px-1.5" title="Resend" onClick={() => { update(i.id, { status: "Pending", sentAt: new Date().toISOString() }); toast.info("Invitation resent"); }}><RefreshCw className="h-3.5 w-3.5" /></Button>
                      <Button size="sm" variant="ghost" className="h-6 px-1.5" title="Extend expiry" onClick={() => { update(i.id, { expiresAt: new Date(Date.now() + 14 * 86400000).toISOString() }); toast.info("Expiry extended 14 days"); }}><Clock className="h-3.5 w-3.5" /></Button>
                      <Button size="sm" variant="ghost" className="h-6 px-1.5 text-destructive" title="Revoke" onClick={() => { update(i.id, { status: "Revoked" }); toast.warning("Invitation revoked"); }}><Ban className="h-3.5 w-3.5" /></Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
