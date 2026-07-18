import { createFileRoute } from "@tanstack/react-router";
import { useData, useCurrentUser } from "@/lib/store";
import { StatusPill, toneForStatus } from "@/components/spx/StatusPill";
import { SectionHeader, EmptyState } from "@/components/spx/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Download, Search } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import type { RequestStatus } from "@/lib/data/types";

const STATUSES: RequestStatus[] = ["New", "Not Requested", "Requested", "In Progress", "Submitted", "Uploaded", "Under Review", "Completed", "Accepted", "Changes Requested", "Not Applicable", "Overdue", "Reopened", "Cancelled"];

export const Route = createFileRoute("/app/rooms/$roomId/requests")({
  component: Requests,
});

function Requests() {
  const { roomId } = Route.useParams();
  const data = useData();
  const me = useCurrentUser();
  const setStatus = useData((s) => s.setRequestStatus);
  const createRequest = useData((s) => s.createRequest);
  const requests = data.requests.filter((r) => r.roomId === roomId);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<string>("all");

  const filtered = requests.filter((r) => (filter === "all" ? true : r.status === filter))
    .filter((r) => (q ? (r.requestedDocument + r.description + r.number).toLowerCase().includes(q.toLowerCase()) : true));

  const onCreate = () => {
    const title = window.prompt("Requested document title");
    if (!title?.trim()) return;
    createRequest({
      roomId,
      number: `R-${String(requests.length + 1).padStart(3, "0")}`,
      category: "General",
      requestedDocument: title.trim(),
      description: "Created from the Requests module.",
      ownerId: me.id,
      priority: "Normal",
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString(),
      status: "New",
    });
    toast.success("Request created");
  };

  const exportCSV = () => {
    const rows = [["Number", "Category", "Requested Document", "Priority", "Due Date", "Status", "Owner"], ...filtered.map((r) => [r.number, r.category, r.requestedDocument, r.priority, r.dueDate, r.status, data.users.find((u) => u.id === r.ownerId)?.name ?? ""])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `requests-${roomId}.csv`; a.click();
    toast.success("Request list exported");
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Document Request List"
        description="Deal Room due diligence request list. Track requested documents, assigned owners, priority, and review status."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={exportCSV}><Download className="h-3.5 w-3.5" />Export</Button>
            <Button size="sm" onClick={onCreate}><Plus className="h-3.5 w-3.5" />Create request</Button>
          </>
        }
      />
      <div className="flex items-center gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-sm border bg-surface px-2.5">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search requests…" className="h-9 border-0 shadow-none focus-visible:ring-0" />
        </div>
        <select className="h-9 rounded-sm border bg-surface px-2 text-xs" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No requests" description="No document requests match the current filters." />
      ) : (
        <div className="overflow-hidden rounded-md border">
          <table className="w-full text-xs">
            <thead className="bg-surface-2 text-2xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-2 py-2 text-left font-medium">#</th>
                <th className="px-2 py-2 text-left font-medium">Category</th>
                <th className="px-2 py-2 text-left font-medium">Requested Document</th>
                <th className="px-2 py-2 text-left font-medium">Owner</th>
                <th className="px-2 py-2 text-left font-medium">Priority</th>
                <th className="px-2 py-2 text-left font-medium">Due</th>
                <th className="px-2 py-2 text-left font-medium">Status</th>
                <th className="px-2 py-2 text-left font-medium">Uploaded</th>
                <th className="px-2 py-2 text-left font-medium">Reviewer</th>
                <th className="px-2 py-2 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const uploaded = r.uploadedDocId ? data.documents.find((d) => d.id === r.uploadedDocId) : null;
                const owner = data.users.find((u) => u.id === r.ownerId);
                const reviewer = r.reviewerId ? data.users.find((u) => u.id === r.reviewerId) : null;
                return (
                  <tr key={r.id} className="border-t align-top hover:bg-surface-2/60">
                    <td className="px-2 py-2 tabular-nums font-medium">{r.number}</td>
                    <td className="px-2 py-2 text-muted-foreground">{r.category}</td>
                    <td className="px-2 py-2">
                      <div className="font-medium">{r.requestedDocument}</div>
                      <div className="text-2xs text-muted-foreground line-clamp-2">{r.description}</div>
                    </td>
                    <td className="px-2 py-2 text-muted-foreground">{owner?.name}</td>
                    <td className="px-2 py-2"><StatusPill tone={r.priority === "Critical" ? "danger" : r.priority === "High" ? "warning" : "neutral"}>{r.priority}</StatusPill></td>
                    <td className="px-2 py-2 tabular-nums text-muted-foreground">{format(new Date(r.dueDate), "PP")}</td>
                    <td className="px-2 py-2">
                      <select value={r.status} onChange={(e) => setStatus(r.id, e.target.value as any)} className="rounded-sm border bg-surface px-1.5 py-0.5 text-2xs">
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="px-2 py-2">{uploaded ? <a href={`/app/rooms/${roomId}/documents/${uploaded.id}`} className="text-accent hover:underline">{uploaded.name}</a> : "—"}</td>
                    <td className="px-2 py-2 text-muted-foreground">{reviewer?.name ?? "—"}</td>
                    <td className="px-2 py-2">
                      <div className="flex flex-wrap gap-1">
                        <button className="rounded-sm border px-1.5 py-0.5 text-3xs hover:bg-muted" onClick={() => { setStatus(r.id, "Accepted"); toast.success("Request accepted"); }}>Accept</button>
                        <button className="rounded-sm border px-1.5 py-0.5 text-3xs hover:bg-muted" onClick={() => { setStatus(r.id, "Changes Requested"); toast.info("Changes requested"); }}>Changes</button>
                        <button className="rounded-sm border px-1.5 py-0.5 text-3xs hover:bg-muted" onClick={() => { setStatus(r.id, "Not Applicable"); }}>N/A</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
