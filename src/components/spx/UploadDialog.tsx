import { useData } from "@/lib/store";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useMemo, useState } from "react";
import { Upload, FileText } from "lucide-react";
import { toast } from "sonner";
import type { Document } from "@/lib/data/types";

export function UploadDialog({
  open,
  onOpenChange,
  roomId,
  defaultFolderId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  roomId: string;
  defaultFolderId?: string | null;
}) {
  // Select stable store slices — never .filter() inside the Zustand selector
  // (a new array every call causes infinite re-renders).
  const allFolders = useData((s) => s.folders);
  const allDocuments = useData((s) => s.documents);
  const simulateUpload = useData((s) => s.simulateUpload);

  const folders = useMemo(
    () => allFolders.filter((f) => f.roomId === roomId),
    [allFolders, roomId],
  );
  const documents = useMemo(
    () => allDocuments.filter((d) => d.roomId === roomId),
    [allDocuments, roomId],
  );

  const [files, setFiles] = useState<File[]>([]);
  const [folderId, setFolderId] = useState(defaultFolderId ?? "");
  const [classification, setClassification] = useState<Document["classification"]>("Confidential");
  const [publish, setPublish] = useState(false);
  const [step, setStep] = useState<"pick" | "review" | "done">("pick");

  const resolvedFolderId =
    folderId || defaultFolderId || folders.find((f) => !f.parentId)?.id || "";

  const duplicates = useMemo(() => {
    const names = new Set(documents.map((d) => d.name.toLowerCase()));
    return files.filter((f) => names.has(f.name.replace(/\.[^.]+$/, "").toLowerCase()));
  }, [files, documents]);

  const reset = () => {
    setFiles([]);
    setStep("pick");
    setPublish(false);
  };

  const onClose = (v: boolean) => {
    if (!v) reset();
    onOpenChange(v);
  };

  const startUpload = () => {
    if (!resolvedFolderId || files.length === 0) return;
    simulateUpload({
      roomId,
      folderId: resolvedFolderId,
      files: files.map((f) => ({
        name: f.name,
        ext: f.name.split(".").pop()?.toLowerCase() || "pdf",
        size: f.size || 120000,
      })),
      classification,
      publish,
    });
    setStep("done");
    toast.success(
      publish
        ? `Uploading and publishing ${files.length} file${files.length === 1 ? "" : "s"}`
        : `Uploading ${files.length} file${files.length === 1 ? "" : "s"} as draft`,
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Upload documents</DialogTitle>
          <DialogDescription>
            Drag files here or browse. Progress continues in the upload tray if you close this dialog.
          </DialogDescription>
        </DialogHeader>

        {step === "pick" && (
          <div className="space-y-4">
            <label
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed bg-surface-2 px-6 py-10 text-center transition-colors hover:border-file-accent/50 hover:bg-muted/30"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                setFiles(Array.from(e.dataTransfer.files));
                setStep("review");
              }}
            >
              <Upload className="h-8 w-8 text-file-accent" />
              <div className="mt-3 text-sm font-medium">Drop files to upload</div>
              <div className="mt-1 text-xs text-muted-foreground">
                PDF, Office, images — multiple files supported
              </div>
              <input
                type="file"
                multiple
                className="hidden"
                onChange={(e) => {
                  setFiles(Array.from(e.target.files ?? []));
                  setStep("review");
                }}
              />
              <Button type="button" variant="outline" size="sm" className="mt-4 rounded-lg" asChild>
                <span>Browse files</span>
              </Button>
            </label>
          </div>
        )}

        {step === "review" && (
          <div className="space-y-4">
            <ul className="max-h-40 space-y-1 overflow-y-auto rounded-lg border p-2">
              {files.map((f) => (
                <li key={f.name + f.size} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs">
                  <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="flex-1 truncate font-medium">{f.name}</span>
                  <span className="text-muted-foreground">{(f.size / 1024).toFixed(0)} KB</span>
                </li>
              ))}
            </ul>
            {duplicates.length > 0 && (
              <div className="rounded-lg border border-warning/40 bg-[color-mix(in_oklab,var(--warning)_12%,transparent)] px-3 py-2 text-xs">
                {duplicates.length} file{duplicates.length === 1 ? "" : "s"} may be a new version of an
                existing document. Upload will keep both unless you replace later.
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label className="text-xs">Destination folder</Label>
                <select
                  className="mt-1 h-9 w-full rounded-lg border bg-background px-2 text-sm"
                  value={resolvedFolderId}
                  onChange={(e) => setFolderId(e.target.value)}
                >
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.number} {f.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-xs">Classification</Label>
                <select
                  className="mt-1 h-9 w-full rounded-lg border bg-background px-2 text-sm"
                  value={classification}
                  onChange={(e) => setClassification(e.target.value as Document["classification"])}
                >
                  <option value="Internal">Internal</option>
                  <option value="Confidential">Confidential</option>
                  <option value="Restricted">Restricted</option>
                </select>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} />
              Publish immediately after upload
            </label>
            {publish && (
              <p className="text-xs text-muted-foreground">
                Publishing will make these files available to members whose templates allow them to see
                published documents.
              </p>
            )}
          </div>
        )}

        {step === "done" && (
          <div className="rounded-xl bg-surface-2 px-4 py-8 text-center">
            <div className="text-sm font-semibold">Upload started</div>
            <p className="mt-1 text-xs text-muted-foreground">
              Track progress in the upload tray. You can keep working in the room.
            </p>
          </div>
        )}

        <DialogFooter>
          {step === "review" && (
            <>
              <Button variant="outline" onClick={() => setStep("pick")}>
                Back
              </Button>
              <Button onClick={startUpload} disabled={!resolvedFolderId || files.length === 0}>
                {publish ? "Upload & publish" : "Upload as draft"}
              </Button>
            </>
          )}
          {step === "done" && (
            <Button
              onClick={() => {
                onClose(false);
              }}
            >
              Done
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
