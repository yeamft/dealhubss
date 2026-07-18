import { createFileRoute, Link } from "@tanstack/react-router";
import { useData, useCurrentUser, visibleDocuments } from "@/lib/store";
import { StatusPill } from "@/components/spx/StatusPill";
import { ReadinessBar, SectionHeader } from "@/components/spx/primitives";
import { ChevronDown, ChevronRight, Lock, FileText } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/app/rooms/$roomId/dd-index")({
  component: DDIndex,
});

function DDIndex() {
  const { roomId } = Route.useParams();
  const data = useData();
  const me = useCurrentUser();
  const folders = data.folders.filter((f) => f.roomId === roomId);
  const docs = visibleDocuments(me.id, roomId, data);
  const requests = data.requests.filter((r) => r.roomId === roomId);
  const [open, setOpen] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Due Diligence Index"
        description="Formal disclosure checklist with numbered index sections, publication status, and missing-document indicators."
      />
      <div className="overflow-hidden rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-surface-2 text-2xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-2 text-left font-medium">#</th>
              <th className="px-3 py-2 text-left font-medium">Section</th>
              <th className="px-3 py-2 text-left font-medium">Status</th>
              <th className="px-3 py-2 text-left font-medium">Completion</th>
              <th className="px-3 py-2 text-left font-medium">Published</th>
              <th className="px-3 py-2 text-left font-medium">Missing</th>
              <th className="px-3 py-2 text-left font-medium">Requests</th>
            </tr>
          </thead>
          <tbody>
            {folders.filter((f) => !f.parentId).map((top) => {
              const kids = folders.filter((f) => f.parentId === top.id);
              const scope = [top, ...kids];
              const scopeDocs = docs.filter((d) => scope.some((s) => s.id === d.folderId));
              const pub = scopeDocs.filter((d) => d.status === "Published").length;
              const cat = `${top.number} `;
              const catRequests = requests.filter((r) => r.category.startsWith(cat) || r.category.includes(top.name));
              const missing = catRequests.filter((r) => r.status !== "Accepted" && r.status !== "Not Applicable" && r.status !== "Uploaded").length;
              const completion = scopeDocs.length ? Math.round((pub / scopeDocs.length) * 100) : (catRequests.length ? 0 : 100);
              const isOpen = open[top.id];
              return (
                <>
                  <tr key={top.id} className="border-t bg-surface-2/40">
                    <td className="px-3 py-2 tabular-nums text-muted-foreground">{top.number}</td>
                    <td className="px-3 py-2">
                      <button onClick={() => setOpen({ ...open, [top.id]: !isOpen })} className="flex items-center gap-1.5 font-medium">
                        {kids.length > 0 && (isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />)}
                        {top.name}
                      </button>
                    </td>
                    <td className="px-3 py-2">
                      {scopeDocs.length === 0 ? <StatusPill tone="expired">Empty</StatusPill> : missing ? <StatusPill tone="warning">Incomplete</StatusPill> : <StatusPill tone="success">Complete</StatusPill>}
                    </td>
                    <td className="px-3 py-2"><div className="flex items-center gap-2"><ReadinessBar value={completion} className="w-24" /><span className="tabular-nums text-xs text-muted-foreground">{completion}%</span></div></td>
                    <td className="px-3 py-2 tabular-nums">{pub} / {scopeDocs.length}</td>
                    <td className="px-3 py-2 tabular-nums text-[color:var(--destructive)]">{missing || "—"}</td>
                    <td className="px-3 py-2 tabular-nums">{catRequests.length}</td>
                  </tr>
                  {isOpen && kids.map((k) => {
                    const kDocs = docs.filter((d) => d.folderId === k.id);
                    const kPub = kDocs.filter((d) => d.status === "Published").length;
                    const kComp = kDocs.length ? Math.round((kPub / kDocs.length) * 100) : 0;
                    return (
                      <tr key={k.id} className="border-t">
                        <td className="px-3 py-1.5 pl-8 tabular-nums text-xs text-muted-foreground">{k.number}</td>
                        <td className="px-3 py-1.5">
                          <Link to="/app/rooms/$roomId/documents" params={{ roomId }} className="flex items-center gap-1.5 hover:text-accent">
                            <FileText className="h-3 w-3 text-muted-foreground" />
                            {k.name}
                            {k.ndaRequired && <Lock className="h-3 w-3 text-[color:var(--nda)]" />}
                            {k.restricted && <StatusPill tone="restricted">Restricted</StatusPill>}
                          </Link>
                        </td>
                        <td className="px-3 py-1.5">{kDocs.length === 0 ? <StatusPill tone="expired">Empty</StatusPill> : <StatusPill tone="published">Published</StatusPill>}</td>
                        <td className="px-3 py-1.5"><div className="flex items-center gap-2"><ReadinessBar value={kComp} className="w-16" /><span className="text-2xs tabular-nums text-muted-foreground">{kComp}%</span></div></td>
                        <td className="px-3 py-1.5 tabular-nums text-xs">{kPub} / {kDocs.length}</td>
                        <td className="px-3 py-1.5 text-xs">—</td>
                        <td className="px-3 py-1.5 text-xs">—</td>
                      </tr>
                    );
                  })}
                </>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
