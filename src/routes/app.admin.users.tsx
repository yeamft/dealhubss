import { createFileRoute } from "@tanstack/react-router";
import { useData } from "@/lib/store";
import { StatusPill } from "@/components/spx/StatusPill";
import { SectionHeader } from "@/components/spx/primitives";
import { formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/app/admin/users")({
  component: Users,
});

function Users() {
  const data = useData();
  return (
    <div className="space-y-4 p-6">
      <SectionHeader title="User Management" description="Enterprise user directory (Oracle-style). Manage roles, organisations, and account status." />
      <div className="overflow-hidden rounded-md border">
        <table className="w-full text-xs">
          <thead className="bg-surface-2 text-2xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-2 text-left font-medium">User</th>
              <th className="px-3 py-2 text-left font-medium">Organisation</th>
              <th className="px-3 py-2 text-left font-medium">Role</th>
              <th className="px-3 py-2 text-left font-medium">Rooms</th>
              <th className="px-3 py-2 text-left font-medium">Last login</th>
              <th className="px-3 py-2 text-left font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {data.users.map((u) => {
              const org = data.organizations.find((o) => o.id === u.orgId);
              const rooms = data.memberships.filter((m) => m.userId === u.id).length;
              return (
                <tr key={u.id} className="border-t">
                  <td className="px-3 py-2"><div className="font-medium">{u.name}</div><div className="text-2xs text-muted-foreground">{u.email} · {u.title}</div></td>
                  <td className="px-3 py-2 text-muted-foreground">{org?.name}</td>
                  <td className="px-3 py-2"><StatusPill tone={u.role === "admin" ? "danger" : u.role === "manager" ? "info" : u.role === "internal" ? "neutral" : "nda"}>{u.role}</StatusPill></td>
                  <td className="px-3 py-2 tabular-nums">{rooms}</td>
                  <td className="px-3 py-2 text-muted-foreground">{formatDistanceToNow(new Date(u.lastLogin), { addSuffix: true })}</td>
                  <td className="px-3 py-2">{u.active ? <StatusPill tone="success">Active</StatusPill> : <StatusPill tone="danger">Suspended</StatusPill>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
