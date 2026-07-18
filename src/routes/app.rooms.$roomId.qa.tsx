import { createFileRoute } from "@tanstack/react-router";
import { useData, useCurrentUser, isInternalRole } from "@/lib/store";
import { StatusPill, toneForStatus } from "@/components/spx/StatusPill";
import { SectionHeader, EmptyState } from "@/components/spx/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/rooms/$roomId/qa")({
  component: QA,
});

function QA() {
  const { roomId } = Route.useParams();
  const data = useData();
  const me = useCurrentUser();
  const isInt = isInternalRole(me.role);
  const createQuestion = useData((s) => s.createQuestion);
  const questions = data.questions
    .filter((q) => q.roomId === roomId)
    .filter((q) => isInt || q.status === "Published" || q.submittedById === me.id);
  const publishAnswer = useData((s) => s.publishAnswer);
  const assign = useData((s) => s.assignQuestion);
  const addNote = useData((s) => s.addInternalNote);
  const [active, setActive] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [vis, setVis] = useState<"Private" | "Selected" | "All">("Selected");
  const [note, setNote] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [priority, setPriority] = useState<"Low" | "Normal" | "High">("Normal");
  const q = questions.find((x) => x.id === active);

  const submitQuestion = () => {
    if (!subject.trim() || !body.trim()) return;
    createQuestion({
      roomId,
      number: `Q-${String(questions.length + 1).padStart(3, "0")}`,
      subject: subject.trim(),
      question: body.trim(),
      submittedById: me.id,
      orgId: me.orgId,
      priority,
      status: "Submitted",
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
      visibility: "Selected",
    });
    setCreateOpen(false);
    setSubject("");
    setBody("");
    toast.success("Question submitted");
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[380px_1fr]">
      <div className="space-y-2">
        <SectionHeader
          title="Questions"
          actions={
            <Button size="sm" className="rounded-lg gap-1.5" onClick={() => setCreateOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              New
            </Button>
          }
        />
        {questions.length === 0 && (
          <EmptyState
            title="No questions yet"
            description="Ask a controlled question about documents in this room. Answers are reviewed before publication."
            action={
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                Ask a question
              </Button>
            }
          />
        )}
        <ul className="divide-y rounded-xl border bg-card">
          {questions.map((qq) => (
            <li key={qq.id}>
              <button
                type="button"
                onClick={() => setActive(qq.id)}
                className={cn(
                  "interactive-row w-full px-3 py-2.5 text-left hover:bg-muted/50",
                  active === qq.id && "bg-file-accent/8",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-2xs tabular-nums text-muted-foreground">{qq.number}</span>
                  <StatusPill tone={toneForStatus(qq.status)}>{qq.status}</StatusPill>
                </div>
                <div className="mt-0.5 line-clamp-1 text-sm font-medium">{qq.subject}</div>
                <div className="line-clamp-1 text-2xs text-muted-foreground">{qq.question}</div>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        {!q ? (
          <EmptyState
            title="Select a question"
            description="Pick a question from the list to review, assign, or publish an answer."
          />
        ) : (
          <div className="animate-panel-in space-y-4">
            <div className="rounded-xl border bg-card p-4">
              <div className="flex items-center gap-2">
                <StatusPill tone={toneForStatus(q.status)}>{q.status}</StatusPill>
                <StatusPill tone={q.priority === "High" ? "warning" : "neutral"}>{q.priority}</StatusPill>
                <span className="ml-auto text-2xs text-muted-foreground">
                  {q.number} · Submitted {format(new Date(q.submittedAt), "PP")}
                </span>
              </div>
              <h2 className="mt-2 text-lg font-semibold">{q.subject}</h2>
              <p className="mt-2 text-sm">{q.question}</p>
              <div className="mt-3 text-2xs text-muted-foreground">
                From {data.users.find((u) => u.id === q.submittedById)?.name} ·{" "}
                {data.organizations.find((o) => o.id === q.orgId)?.name} · Due{" "}
                {format(new Date(q.dueDate), "PP")}
              </div>
            </div>

            {q.answer && (
              <div className="rounded-xl border bg-card p-4">
                <div className="text-2xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Published answer · Visible to{" "}
                  {q.visibility === "All"
                    ? "all room members"
                    : q.visibility === "Selected"
                      ? "invited organisation"
                      : "private"}
                </div>
                <p className="mt-1.5 text-sm">{q.answer}</p>
              </div>
            )}

            {isInt && q.status !== "Published" && (
              <div className="rounded-xl border bg-card p-4">
                <div className="text-2xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Manager workflow
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <label>Assign to:</label>
                  <select
                    className="rounded-lg border bg-surface px-2 py-1 text-xs"
                    defaultValue={q.ownerId ?? ""}
                    onChange={(e) => {
                      assign(q.id, e.target.value);
                      toast.success("Question assigned");
                    }}
                  >
                    <option value="">— Unassigned —</option>
                    {data.users
                      .filter((u) => isInternalRole(u.role))
                      .map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="mt-3">
                  <label className="text-2xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Draft answer
                  </label>
                  <Textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Draft the response…"
                    className="mt-1 min-h-[100px]"
                  />
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <label className="text-xs">Visibility:</label>
                    <select
                      value={vis}
                      onChange={(e) => setVis(e.target.value as "Private" | "Selected" | "All")}
                      className="rounded-lg border bg-surface px-2 py-1 text-xs"
                    >
                      <option value="Private">Private (submitter only)</option>
                      <option value="Selected">Selected organisation</option>
                      <option value="All">All room members</option>
                    </select>
                    <Button
                      size="sm"
                      className="ml-auto rounded-lg"
                      disabled={!draft.trim()}
                      onClick={() => {
                        publishAnswer(q.id, draft, vis);
                        setDraft("");
                        toast.success("Answer published");
                      }}
                    >
                      Approve &amp; publish
                    </Button>
                  </div>
                </div>
                <div className="mt-4 border-t pt-3">
                  <label className="text-2xs font-semibold uppercase tracking-wide text-amber-700">
                    Internal notes (never shown to external users)
                  </label>
                  {q.internalNotes.map((n, i) => (
                    <div
                      key={i}
                      className="mt-1 rounded-lg border border-amber-200/60 bg-amber-50/80 p-2 text-xs"
                    >
                      <div className="text-2xs text-muted-foreground">
                        {data.users.find((u) => u.id === n.by)?.name} · {format(new Date(n.at), "PP")}
                      </div>
                      <div>{n.text}</div>
                    </div>
                  ))}
                  <div className="mt-2 flex gap-2">
                    <Input
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Add internal note…"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (note) {
                          addNote(q.id, note, me.id);
                          setNote("");
                          toast.success("Internal note added");
                        }
                      }}
                    >
                      Add
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ask a question</DialogTitle>
            <DialogDescription>
              Questions are reviewed before answers are published to the room.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Subject</Label>
              <Input className="mt-1" value={subject} onChange={(e) => setSubject(e.target.value)} />
            </div>
            <div>
              <Label className="text-xs">Question</Label>
              <Textarea className="mt-1" value={body} onChange={(e) => setBody(e.target.value)} rows={4} />
            </div>
            <div>
              <Label className="text-xs">Priority</Label>
              <select
                className="mt-1 h-9 w-full rounded-lg border bg-background px-2 text-sm"
                value={priority}
                onChange={(e) => setPriority(e.target.value as "Low" | "Normal" | "High")}
              >
                <option value="Low">Low</option>
                <option value="Normal">Normal</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button disabled={!subject.trim() || !body.trim()} onClick={submitQuestion}>
              Submit question
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
