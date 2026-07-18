import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useData, useSession, useCurrentUser } from "@/lib/store";
import { SecurityBanner } from "@/components/spx/SecurityBanner";
import { SectionHeader } from "@/components/spx/primitives";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Lock, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";

export const Route = createFileRoute("/app/nda/$roomId")({
  component: NDA,
});

function NDA() {
  const { roomId } = Route.useParams();
  const nav = useNavigate();
  const room = useData((s) => s.rooms.find((r) => r.id === roomId));
  const orgs = useData((s) => s.organizations);
  const me = useCurrentUser();
  const org = orgs.find((o) => o.id === me.orgId);
  const accept = useSession((s) => s.acceptNDA);
  const logActivity = useData((s) => s.logActivity);
  const [agree, setAgree] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const steps = useMemo(
    () => [
      { label: "Invitation accepted", done: true },
      { label: "Identity confirmed", done: true },
      { label: "Review NDA", done: scrolled },
      { label: "Accept & enter room", done: false },
    ],
    [scrolled],
  );

  if (!room) return <div className="p-6 text-sm text-muted-foreground">Room not found.</div>;

  const progress = Math.round(((2 + (scrolled ? 1 : 0)) / 4) * 100);

  return (
    <div className="mx-auto max-w-3xl animate-fade-up space-y-4 p-6">
      <SecurityBanner variant="nda">
        You must review and accept the applicable NDA before continuing to <b>{room.name}</b>.
      </SecurityBanner>

      <SectionHeader
        title="Non-Disclosure Agreement"
        description={`${room.name} · ${room.classification} · ${room.transactionType}`}
      />

      <div className="rounded-xl border bg-card p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium">Acceptance progress</span>
          <span className="tabular-nums text-muted-foreground">{progress}%</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-file-accent transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
        <ol className="mt-3 grid gap-1.5 sm:grid-cols-4">
          {steps.map((s) => (
            <li key={s.label} className="flex items-center gap-1.5 text-2xs text-muted-foreground">
              <CheckCircle2
                className={`h-3.5 w-3.5 ${s.done ? "text-[color:var(--success)]" : "text-muted-foreground/40"}`}
              />
              {s.label}
            </li>
          ))}
        </ol>
      </div>

      <div className="rounded-xl border bg-card p-4 text-sm leading-relaxed">
        <div className="mb-3 grid gap-1 text-xs text-muted-foreground sm:grid-cols-2">
          <div>
            Signer · <span className="text-foreground">{me.name}</span> ({me.email})
          </div>
          <div>
            Organization · <span className="text-foreground">{org?.name}</span>
          </div>
        </div>
        <h3 className="font-semibold">Mutual Non-Disclosure Agreement</h3>
        <div
          className="mt-2 max-h-64 overflow-y-auto scroll-thin rounded-lg border bg-surface-2 p-3 text-muted-foreground"
          onScroll={(e) => {
            const el = e.currentTarget;
            if (el.scrollTop + el.clientHeight >= el.scrollHeight - 24) setScrolled(true);
          }}
        >
          <p>
            This agreement is entered into between SPX Holdings (&quot;Discloser&quot;) and the accessing
            party (&quot;Recipient&quot;) in connection with the {room.name} process.
          </p>
          <ol className="mt-3 list-decimal space-y-2 pl-5">
            <li>
              Recipient acknowledges that all documents accessed within this data room constitute
              Confidential Information.
            </li>
            <li>
              Recipient shall not disclose, reproduce, forward, or use Confidential Information for any
              purpose other than the evaluation of the transaction.
            </li>
            <li>
              Downloads, if permitted, will bear a personalised watermark identifying Recipient. Removing
              or obscuring the watermark constitutes a breach.
            </li>
            <li>
              All access is logged in an immutable audit trail. Unusual activity may result in suspension
              of access.
            </li>
            <li>
              Recipient&apos;s obligations survive expiry of data-room access for a period of three (3)
              years.
            </li>
            <li>
              Scroll to the end of this notice to enable acceptance. Your identity, organisation, and
              timestamp will be recorded upon acceptance.
            </li>
          </ol>
          <p className="mt-4 text-2xs">— End of agreement —</p>
        </div>

        <div className="mt-4 flex items-start gap-2">
          <Checkbox
            id="agree"
            checked={agree}
            disabled={!scrolled}
            onCheckedChange={(v) => setAgree(!!v)}
          />
          <label htmlFor="agree" className="text-sm leading-snug">
            I have read and accept the NDA. My acceptance will be recorded with my identity (
            {me.name}), organisation ({org?.name}), and timestamp.
            {!scrolled && (
              <span className="mt-1 block text-2xs text-muted-foreground">
                Scroll through the full agreement to enable this checkbox.
              </span>
            )}
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            disabled={!agree || !scrolled}
            className="rounded-lg gap-1.5"
            onClick={() => {
              accept(roomId);
              logActivity({
                userId: me.id,
                roomId,
                type: "nda.signed",
                severity: "info",
                detail: `Accepted ${format(new Date(), "PPpp")} · ${me.email}`,
              });
              toast.success("NDA accepted — access activated");
              nav({ to: "/app/rooms/$roomId", params: { roomId } });
            }}
          >
            <Lock className="h-3.5 w-3.5" />
            Accept &amp; enter room
          </Button>
          <Button variant="outline" className="rounded-lg" onClick={() => nav({ to: "/app" })}>
            Decline
          </Button>
        </div>
      </div>
    </div>
  );
}
