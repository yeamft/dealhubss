import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useData } from "@/lib/store";
import { SecurityBanner } from "@/components/spx/SecurityBanner";
import { SectionHeader } from "@/components/spx/primitives";
import { StatusPill } from "@/components/spx/StatusPill";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export const Route = createFileRoute("/app/invite/$token")({
  component: InviteAccept,
});

function InviteAccept() {
  const { token } = Route.useParams();
  const data = useData();
  const nav = useNavigate();
  const inv = data.invitations.find((i) => i.token === token);
  const room = inv ? data.rooms.find((r) => r.id === inv.roomId) : null;
  const org = inv ? data.organizations.find((o) => o.id === inv.orgId) : null;
  const update = useData((s) => s.updateInvitation);

  if (!inv || !room) {
    return (
      <div className="mx-auto max-w-xl p-6">
        <SecurityBanner variant="critical">Invalid or unknown invitation token.</SecurityBanner>
      </div>
    );
  }

  const expired = new Date(inv.expiresAt) < new Date() || inv.status === "Expired" || inv.status === "Revoked";

  return (
    <div className="mx-auto max-w-2xl p-6 space-y-4">
      <SectionHeader title="Data Room Invitation" description={`You have been invited to join ${room.name}`} />
      <div className="rounded-md border bg-card p-4 text-sm">
        <div className="grid grid-cols-2 gap-y-1">
          <span className="text-muted-foreground">Invitee</span><span className="font-medium">{inv.name} ({inv.email})</span>
          <span className="text-muted-foreground">Organisation</span><span>{org?.name}</span>
          <span className="text-muted-foreground">Room</span><span>{room.name}</span>
          <span className="text-muted-foreground">Role</span><span><StatusPill>{inv.role}</StatusPill></span>
          <span className="text-muted-foreground">Expires</span><span>{format(new Date(inv.expiresAt), "PPp")}</span>
          <span className="text-muted-foreground">NDA</span><span>{inv.ndaRequired ? "Required" : "Not required"}</span>
        </div>
      </div>
      {expired ? (
        <SecurityBanner variant="critical">This invitation has expired or been revoked. Please contact the room manager.</SecurityBanner>
      ) : (
        <div className="flex gap-2">
          <Button onClick={() => {
            update(inv.id, { status: "Accepted" });
            if (inv.ndaRequired) nav({ to: "/app/nda/$roomId", params: { roomId: inv.roomId } });
            else nav({ to: "/app/rooms/$roomId", params: { roomId: inv.roomId } });
          }}>Accept invitation</Button>
          <Button variant="outline" asChild><Link to="/app">Decline</Link></Button>
        </div>
      )}
    </div>
  );
}
