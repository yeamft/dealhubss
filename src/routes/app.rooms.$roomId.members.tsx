import { createFileRoute } from "@tanstack/react-router";
import { useData } from "@/lib/store";
import { StatusPill } from "@/components/spx/StatusPill";
import { SectionHeader } from "@/components/spx/primitives";
import { Button } from "@/components/ui/button";
import { UserPlus, Ban, ShieldCheck } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/rooms/$roomId/members")({
  component: Members,
});

function Members() {
  const { roomId } = Route.useParams();
  const data = useData();
  const updateMembership = useData((s) => s.updateMembership);
  const logActivity = useData((s) => s.logActivity);
  const createInvitation = useData((s) => s.createInvitation);
  const room = data.rooms.find((r) => r.id === roomId)!;
  const orgs = data.organizations.filter((o) => room.organizations.includes(o.id));
  const memberships = data.memberships.filter((m) => m.roomId === roomId);

  const invite = () => {
    const email = window.prompt("Invitee email");
    if (!email?.trim()) return;
    createInvitation({
      email: email.trim(),
      name: email.trim().split("@")[0],
      orgId: room.organizations[0],
      roomId,
      role: "external",
      templateId: data.permissionTemplates[0]?.id ?? "tpl-view",
      sentById: useData.getState().users.find((u) => u.role === "admin")?.id ?? "u-admin",
      expiresAt: new Date(Date.now() + 14 * 86400000).toISOString(),
      ndaRequired: true,
    });
    toast.success(`Invitation sent to ${email.trim()}`);
  };

  const revoke = (mId: string, name: string) => {
    if (!window.confirm(`Revoke access for ${name}? They will immediately lose visibility into this room.`)) return;
    updateMembership(mId, { active: false });
    logActivity({
      userId: useData.getState().users.find((u) => u.role === "admin")?.id ?? "u-admin",
      roomId,
      type: "member.suspended",
      targetLabel: name,
      severity: "warning",
    });
    toast.success(`Access revoked for ${name}`, {
      action: {
        label: "Undo",
        onClick: () => updateMembership(mId, { active: true }),
      },
    });
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="People"
        description="Participants grouped by organization. NDA status, templates, and session controls."
        actions={
          <Button size="sm" className="rounded-lg gap-1.5" onClick={invite}>
            <UserPlus className="h-3.5 w-3.5" />
            Invite
          </Button>
        }
      />

      {orgs.map((org) => {
        const orgMembers = memberships.filter((m) => data.users.find((u) => u.id === m.userId)?.orgId === org.id);
        if (orgMembers.length === 0) return null;
        return (
          <div key={org.id} className="overflow-hidden rounded-xl border">
            <div className="flex items-center justify-between bg-surface-2 px-3 py-2.5 text-xs">
              <div className="font-semibold">{org.name}</div>
              <div className="text-muted-foreground">
                {orgMembers.filter((m) => m.active).length} active · {org.type}
              </div>
            </div>
            <table className="w-full text-xs">
              <thead className="text-2xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">User</th>
                  <th className="px-3 py-2 text-left font-medium">Role</th>
                  <th className="px-3 py-2 text-left font-medium">Template</th>
                  <th className="px-3 py-2 text-left font-medium">NDA</th>
                  <th className="px-3 py-2 text-left font-medium">Access expires</th>
                  <th className="px-3 py-2 text-left font-medium">Last activity</th>
                  <th className="px-3 py-2 text-left font-medium">Status</th>
                  <th className="px-3 py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orgMembers.map((m) => {
                  const u = data.users.find((uu) => uu.id === m.userId)!;
                  const tpl = data.permissionTemplates.find((t) => t.id === m.templateId);
                  return (
                    <tr key={m.id} className={cn("border-t align-middle", !m.active && "opacity-50")}>
                      <td className="px-3 py-2">
                        <div className="font-medium">{u.name}</div>
                        <div className="text-2xs text-muted-foreground">
                          {u.email} · {u.title}
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <StatusPill
                          tone={
                            u.role === "admin"
                              ? "danger"
                              : u.role === "manager"
                                ? "info"
                                : u.role === "internal"
                                  ? "neutral"
                                  : "nda"
                          }
                        >
                          {u.role}
                        </StatusPill>
                      </td>
                      <td className="px-3 py-2">{tpl?.name}</td>
                      <td className="px-3 py-2">
                        {m.ndaSigned ? (
                          <StatusPill tone="success">Signed</StatusPill>
                        ) : (
                          <StatusPill tone="warning">Pending</StatusPill>
                        )}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {m.accessExpiresAt ? format(new Date(m.accessExpiresAt), "PP") : "—"}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {m.lastActivity
                          ? formatDistanceToNow(new Date(m.lastActivity), { addSuffix: true })
                          : "—"}
                      </td>
                      <td className="px-3 py-2">
                        <StatusPill tone={m.active ? "success" : "danger"}>
                          {m.active ? "Active" : "Suspended"}
                        </StatusPill>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2"
                            title="Extend expiry 30 days"
                            onClick={() => {
                              const next = new Date(Date.now() + 30 * 86400000).toISOString();
                              updateMembership(m.id, { accessExpiresAt: next });
                              toast.success(`Extended access for ${u.name}`);
                            }}
                          >
                            <ShieldCheck className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2"
                            title="Suspend access"
                            onClick={() => revoke(m.id, u.name)}
                          >
                            <Ban className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
