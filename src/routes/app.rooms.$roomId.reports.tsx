import { createFileRoute } from "@tanstack/react-router";
import { useData } from "@/lib/store";
import { SectionHeader } from "@/components/spx/primitives";
import { Button } from "@/components/ui/button";
import { FileStack, Download } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/rooms/$roomId/reports")({
  component: Reports,
});

const REPORTS = [
  { id: "index", name: "Data-room index" },
  { id: "readiness", name: "Document-readiness report" },
  { id: "missing", name: "Missing-document report" },
  { id: "requests", name: "Document-request report" },
  { id: "permissions", name: "Permission report" },
  { id: "user-access", name: "User-access report" },
  { id: "nda", name: "NDA-signature report" },
  { id: "qa", name: "Q&A report" },
  { id: "doc-engagement", name: "Document-engagement report" },
  { id: "org-engagement", name: "Organisation-engagement report" },
  { id: "download", name: "Download report" },
  { id: "clean-download", name: "Clean-download report" },
  { id: "audit", name: "Audit-log export" },
  { id: "security", name: "Security-event report" },
  { id: "closure", name: "Room-closure report" },
];

function Reports() {
  const { roomId } = Route.useParams();
  const data = useData();

  const download = (id: string, name: string, fmt: "csv" | "pdf") => {
    let rows: string[][] = [["Report", name]];
    if (id === "audit") rows = [["When", "User", "Type", "Target", "Detail"], ...data.activity.filter((a) => a.roomId === roomId).map((a) => [a.at, data.users.find((u) => u.id === a.userId)?.name ?? "", a.type, a.targetLabel ?? "", a.detail ?? ""])];
    if (id === "permissions") rows = [["User", "Doc", "Template"], ...data.documentACLs.map((a) => [a.userId, a.docId, a.templateId ?? ""])];
    if (id === "nda") rows = [["User", "Signed", "At"], ...data.memberships.filter((m) => m.roomId === roomId).map((m) => [data.users.find((u) => u.id === m.userId)?.name ?? "", String(m.ndaSigned), m.ndaSignedAt ?? ""])];
    if (fmt === "csv") {
      const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `${id}-${roomId}.csv`; a.click();
    } else {
      const html = `<html><head><title>${name}</title></head><body><h1>${name}</h1><table border="1" cellpadding="6">${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></body></html>`;
      const w = window.open(""); if (w) { w.document.write(html); w.document.close(); w.print(); }
    }
    toast.success(`${name} exported (${fmt.toUpperCase()})`);
  };

  return (
    <div className="space-y-4">
      <SectionHeader title="Reports" description="Generate transaction-oriented reports. Reports are available as spreadsheet (CSV) and printable PDF." />
      <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
        {REPORTS.map((r) => (
          <div key={r.id} className="flex items-center justify-between gap-3 rounded-md border bg-card p-3 text-sm">
            <div className="flex items-center gap-2">
              <FileStack className="h-4 w-4 text-accent" />
              <span className="font-medium">{r.name}</span>
            </div>
            <div className="flex gap-1">
              <Button size="sm" variant="outline" className="h-7 px-2 text-2xs" onClick={() => download(r.id, r.name, "csv")}><Download className="h-3 w-3" />CSV</Button>
              <Button size="sm" variant="outline" className="h-7 px-2 text-2xs" onClick={() => download(r.id, r.name, "pdf")}><Download className="h-3 w-3" />PDF</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
