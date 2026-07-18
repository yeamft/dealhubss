import { createFileRoute } from "@tanstack/react-router";
import { useData } from "@/lib/store";
import { KPI, SectionHeader } from "@/components/spx/primitives";
import { formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/app/rooms/$roomId/analytics")({
  component: Analytics,
});

function Analytics() {
  const { roomId } = Route.useParams();
  const data = useData();
  const docs = data.documents.filter((d) => d.roomId === roomId);
  const activity = data.activity.filter((a) => a.roomId === roomId);
  const members = data.memberships.filter((m) => m.roomId === roomId);

  const viewCounts = docs.map((d) => ({ doc: d, views: d.versions.reduce((s, v) => s + v.views, 0), dls: d.versions.reduce((s, v) => s + v.downloads, 0) }))
    .sort((a, b) => b.views - a.views).slice(0, 8);

  const orgAgg = new Map<string, { views: number; dls: number; name: string }>();
  data.users.forEach((u) => {
    const org = data.organizations.find((o) => o.id === u.orgId)!;
    const uActs = activity.filter((a) => a.userId === u.id).length;
    if (uActs) {
      const cur = orgAgg.get(org.id) ?? { views: 0, dls: 0, name: org.name };
      cur.views += uActs;
      orgAgg.set(org.id, cur);
    }
  });

  return (
    <div className="space-y-6">
      <SectionHeader title="Engagement Analytics" description="Understand stakeholder engagement across documents, users, and organisations." />

      <div className="grid gap-3 md:grid-cols-4">
        <KPI label="Total document views" value={viewCounts.reduce((s, v) => s + v.views, 0)} />
        <KPI label="Total downloads" value={viewCounts.reduce((s, v) => s + v.dls, 0)} />
        <KPI label="Active members" value={members.filter((m) => m.active).length} hint={`${members.length} total`} />
        <KPI label="Docs viewed today" value={activity.filter((a) => a.type === "doc.viewed").length} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <SectionHeader title="Most viewed documents" />
          <div className="mt-2 overflow-hidden rounded-md border">
            <table className="w-full text-xs">
              <thead className="bg-surface-2 text-2xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Document</th>
                  <th className="px-3 py-2 text-right font-medium">Views</th>
                  <th className="px-3 py-2 text-right font-medium">Downloads</th>
                  <th className="px-3 py-2 text-right font-medium">Avg. time</th>
                </tr>
              </thead>
              <tbody>
                {viewCounts.map((v) => (
                  <tr key={v.doc.id} className="border-t">
                    <td className="px-3 py-2 line-clamp-1">{v.doc.name}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{v.views}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{v.dls}</td>
                    <td className="px-3 py-2 text-right text-muted-foreground">{(2 + (v.doc.pages % 6)).toFixed(1)}m</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <SectionHeader title="User engagement" />
          <div className="mt-2 overflow-hidden rounded-md border">
            <table className="w-full text-xs">
              <thead className="bg-surface-2 text-2xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">User</th>
                  <th className="px-3 py-2 text-left font-medium">Organisation</th>
                  <th className="px-3 py-2 text-left font-medium">Last login</th>
                  <th className="px-3 py-2 text-right font-medium">Events</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => {
                  const u = data.users.find((uu) => uu.id === m.userId)!;
                  const org = data.organizations.find((o) => o.id === u.orgId)!;
                  const events = activity.filter((a) => a.userId === u.id).length;
                  return (
                    <tr key={m.id} className="border-t">
                      <td className="px-3 py-2 font-medium">{u.name}</td>
                      <td className="px-3 py-2 text-muted-foreground">{org.name}</td>
                      <td className="px-3 py-2 text-muted-foreground">{formatDistanceToNow(new Date(u.lastLogin), { addSuffix: true })}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{events}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
