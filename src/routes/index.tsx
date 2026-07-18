import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import {
  ShieldCheck,
  Lock,
  ScrollText,
  FileSearch,
  ArrowRight,
  Sparkles,
  Users,
  Eye,
  CheckCircle2,
  Building2,
  Briefcase,
  Scale,
  MessageSquare,
  ListChecks,
  KeyRound,
  Clock,
  Globe2,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export const Route = createFileRoute("/")({
  component: Landing,
});

const NAV = [
  { id: "features", label: "Features" },
  { id: "use-cases", label: "Use cases" },
  { id: "workflows", label: "Workflows" },
  { id: "security", label: "Security" },
  { id: "faq", label: "FAQ" },
] as const;

const FEATURES = [
  {
    icon: FileSearch,
    title: "Due diligence index",
    body: "Numbered folders, request lists, and completion tracking modelled on institutional VDR practice.",
  },
  {
    icon: Lock,
    title: "Per-document ACLs",
    body: "See, view, download, and clean-download controlled independently per user and per document.",
  },
  {
    icon: ShieldCheck,
    title: "NDA-gated access",
    body: "Documents and rooms can require signed NDA acceptance before opening the secure viewer.",
  },
  {
    icon: ScrollText,
    title: "Immutable audit log",
    body: "Every permission change, view, download, and Q&A action written to an append-only trail.",
  },
  {
    icon: KeyRound,
    title: "Personalized watermarks",
    body: "Viewer sessions stamp identity, organisation, timestamp, and document ID on sensitive previews.",
  },
  {
    icon: MessageSquare,
    title: "Controlled Q&A",
    body: "Questions drafted, reviewed, and published only to the organisations that should see them.",
  },
  {
    icon: ListChecks,
    title: "Request lists",
    body: "Buyer-side document requests tracked through submitted, accepted, or not-applicable.",
  },
  {
    icon: Users,
    title: "Multi-org membership",
    body: "Invite counterparties by organisation with role-based access and invitation expiry.",
  },
] as const;

const USE_CASES = [
  {
    id: "ma",
    icon: Briefcase,
    title: "M&A sell-side",
    body: "Stage buyer access by phase, gate teaser vs full data room, and track who opened what before exclusivity.",
    points: ["Phase-based disclosure", "Buyer activity heatmaps", "Exclusivity-ready freeze"],
  },
  {
    id: "fundraise",
    icon: Building2,
    title: "Fundraising & diligence",
    body: "Share financials and legal packs with investors under NDA, with watermarked viewing and expiry dates.",
    points: ["Investor NDA gates", "Watermarked previews", "Room expiry controls"],
  },
  {
    id: "finance",
    icon: Scale,
    title: "Project finance",
    body: "Coordinate lenders, advisors, and bidders across numbered indices without email side channels.",
    points: ["Multi-party rooms", "Numbered DD index", "Request tracking"],
  },
  {
    id: "crossborder",
    icon: Globe2,
    title: "Cross-border disclosure",
    body: "Control clean vs watermarked download by jurisdiction and keep an immutable record for counsel.",
    points: ["Download policies", "Counsel-ready audit", "Org-level templates"],
  },
] as const;

const PREVIEW_TABS = [
  {
    id: "overview",
    label: "Overview",
    title: "Deal Room Readiness",
    subtitle: "148 of 180 documents published",
    readiness: 82,
    rows: [
      ["Uploaded", "180"],
      ["Published", "148"],
      ["NDA-gated", "62"],
      ["Restricted", "24"],
    ],
  },
  {
    id: "files",
    label: "Files",
    title: "01 Corporate",
    subtitle: "12 documents · 3 restricted",
    readiness: 74,
    rows: [
      ["Shareholders Agreement", "PDF"],
      ["Articles of Association", "PDF"],
      ["Cap Table", "XLSX"],
      ["Board Minutes Q3", "PDF"],
    ],
  },
  {
    id: "qa",
    label: "Q&A",
    title: "Open questions",
    subtitle: "6 awaiting publish · 2 drafts",
    readiness: 0,
    rows: [
      ["Working capital bridge", "Assigned"],
      ["IP assignment status", "In review"],
      ["Customer concentration", "Draft"],
      ["Lease liabilities", "Published"],
    ],
  },
  {
    id: "activity",
    label: "Activity",
    title: "Recent events",
    subtitle: "Last 24 hours",
    readiness: 0,
    rows: [
      ["View · Litigation Summary", "2m ago"],
      ["NDA accepted · Horizon", "18m ago"],
      ["Invite sent · IFC counsel", "1h ago"],
      ["Permission change · Cap Table", "3h ago"],
    ],
  },
] as const;

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      el.classList.add("is-visible");
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={cn("reveal", className)}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}

function useCountUp(target: number, active: boolean, duration = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setValue(target);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, target, duration]);
  return value;
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  offset,
  active,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  hint: string;
  offset: string;
  active: boolean;
}) {
  const numeric = /^\d+$/.test(value) ? Number(value) : null;
  const counted = useCountUp(numeric ?? 0, active && numeric !== null);
  const display = numeric !== null ? String(counted) : value;

  return (
    <div style={{ transform: `translateY(${offset})` }}>
      <div className="rounded-xl border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md">
        <Icon className="h-4 w-4 text-accent" />
        <div className="mt-3 text-2xs uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className="mt-1 font-display text-3xl tabular-nums">{display}</div>
        <div className="mt-1 text-xs text-muted-foreground">{hint}</div>
      </div>
    </div>
  );
}

function InteractivePreview() {
  const [tab, setTab] = useState<(typeof PREVIEW_TABS)[number]["id"]>("overview");
  const active = PREVIEW_TABS.find((t) => t.id === tab) ?? PREVIEW_TABS[0];

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
      <div className="flex items-center gap-2 border-b bg-surface-2 px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-restricted/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
        </div>
        <div className="ml-3 text-2xs font-medium text-muted-foreground">
          spx.datarooms / Project Horizon / {active.label}
        </div>
      </div>
      <div className="grid gap-0 md:grid-cols-[220px_1fr]">
        <div className="border-b bg-sidebar/60 p-3 md:border-b-0 md:border-r md:p-4">
          <div className="hidden text-3xs font-semibold uppercase tracking-widest text-muted-foreground md:block">
            Workspace
          </div>
          <ul className="flex gap-1 overflow-x-auto md:mt-3 md:block md:space-y-1 md:overflow-visible">
            {PREVIEW_TABS.map((t) => (
              <li key={t.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "w-full rounded-md px-2.5 py-1.5 text-left text-xs transition-colors",
                    tab === t.id
                      ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                  )}
                >
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="animate-panel-in p-5" key={active.id}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-2xs font-semibold uppercase tracking-widest text-muted-foreground">
                {active.title}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">{active.subtitle}</div>
            </div>
            {active.readiness > 0 && (
              <span className="rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-3xs font-semibold uppercase tracking-wider text-success">
                Active
              </span>
            )}
          </div>
          {active.readiness > 0 && (
            <>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="font-display text-4xl tabular-nums">{active.readiness}%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
                <div
                  className="h-full rounded-full transition-[width] duration-500 ease-out"
                  style={{
                    width: `${active.readiness}%`,
                    background: "linear-gradient(90deg, var(--accent), var(--primary))",
                  }}
                />
              </div>
            </>
          )}
          <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {active.rows.map(([l, v]) => (
              <button
                key={l}
                type="button"
                className="rounded-lg border bg-surface-2/60 p-3 text-left transition-colors hover:border-accent/40 hover:bg-surface"
              >
                <div className="truncate text-sm font-medium">{l}</div>
                <div className="mt-0.5 text-2xs text-muted-foreground">{v}</div>
              </button>
            ))}
          </div>
          <p className="mt-4 text-2xs text-muted-foreground">
            Interactive demo preview — click workspace tabs to explore.
          </p>
        </div>
      </div>
    </div>
  );
}

function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<string>("features");
  const [useCase, setUseCase] = useState<(typeof USE_CASES)[number]["id"]>("ma");
  const [statsActive, setStatsActive] = useState(false);
  const [featured, setFeatured] = useState(0);
  const statsRef = useRef<HTMLDivElement | null>(null);
  const activeCase = USE_CASES.find((u) => u.id === useCase) ?? USE_CASES[0];

  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) setActiveNav(visible.target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStatsActive(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setFeatured((i) => (i + 1) % FEATURES.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, []);

  const scrollTo = useCallback((id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-accent to-primary text-accent-foreground shadow-sm">
              <span className="text-2xs font-bold tracking-tight">SPX</span>
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold">Secure Data Room</div>
              <div className="text-3xs uppercase tracking-[0.14em] text-muted-foreground">
                Enterprise Portal
              </div>
            </div>
          </Link>
          <nav className="hidden items-center gap-1 text-sm md:flex">
            {NAV.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => scrollTo(n.id)}
                className={cn(
                  "rounded-md px-3 py-1.5 transition-colors",
                  activeNav === n.id
                    ? "bg-accent/10 font-medium text-accent"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {n.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="hidden h-8 sm:inline-flex">
              <Link to="/login">Sign in</Link>
            </Button>
            <Button asChild size="sm" className="h-8 rounded-full px-4 shadow-sm">
              <Link to="/login">
                Enter portal <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 md:hidden"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Menu"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>
        {menuOpen && (
          <div className="border-t bg-surface px-6 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {NAV.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => scrollTo(n.id)}
                  className="rounded-md px-2 py-2 text-left text-sm text-muted-foreground hover:bg-muted/50"
                >
                  {n.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60% 40% at 20% 0%, color-mix(in oklab, var(--accent) 18%, transparent), transparent 70%), radial-gradient(50% 40% at 90% 10%, color-mix(in oklab, var(--primary) 14%, transparent), transparent 70%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.35]"
          style={{
            backgroundImage:
              "linear-gradient(to right, color-mix(in oklab, var(--foreground) 6%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--foreground) 6%, transparent) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
            maskImage: "radial-gradient(ellipse at 50% 0%, black 40%, transparent 75%)",
          }}
        />

        <div className="mx-auto max-w-6xl px-6 pb-20 pt-20 md:pt-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-border/70 bg-surface/70 px-3 py-1 text-2xs font-medium uppercase tracking-[0.14em] text-muted-foreground backdrop-blur">
              <Sparkles className="h-3 w-3 text-accent" />
              Invitation-only Deal Room
            </div>
            <h1 className="animate-fade-up mt-6 text-balance text-5xl leading-[1.05] tracking-tight md:text-[64px]">
              <span className="font-display italic text-foreground/90">Secure</span>{" "}
              <span className="font-semibold">deal rooms for</span>
              <br className="hidden md:block" />
              <span className="bg-gradient-to-r from-accent to-primary bg-clip-text font-semibold text-transparent">
                regulated transactions.
              </span>
            </h1>
            <p
              className="animate-fade-up mx-auto mt-6 max-w-2xl text-md leading-relaxed text-muted-foreground"
              style={{ animationDelay: "60ms" }}
            >
              A purpose-built Virtual Data Room for M&amp;A, investor due diligence, project
              finance, procurement, and controlled disclosure — with per-document permissions,
              NDA gating, personalized watermarking, and immutable audit logs.
            </p>
            <div
              className="animate-fade-up mt-8 flex flex-wrap justify-center gap-2.5"
              style={{ animationDelay: "100ms" }}
            >
              <Button asChild size="lg" className="h-11 rounded-full px-5 shadow-md">
                <Link to="/login">
                  Open a data room <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-11 rounded-full px-5"
                onClick={() => scrollTo("features")}
              >
                Explore features
              </Button>
            </div>
            <div
              className="animate-fade-up mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground"
              style={{ animationDelay: "140ms" }}
            >
              {["SOC 2 ready*", "ISO 27001 aligned*", "GDPR mindful*", "Immutable logs"].map(
                (t) => (
                  <div key={t} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                    {t}
                  </div>
                ),
              )}
            </div>
          </div>

          <div
            className="animate-fade-up relative mx-auto mt-16 max-w-5xl"
            style={{ animationDelay: "180ms" }}
          >
            <div
              className="absolute -inset-4 -z-10 rounded-3xl opacity-40 blur-2xl"
              style={{ background: "linear-gradient(120deg, var(--accent), var(--primary))" }}
              aria-hidden
            />
            <InteractivePreview />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 border-t bg-surface-2/40">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <Reveal className="max-w-2xl">
            <div className="text-2xs font-semibold uppercase tracking-[0.18em] text-accent">
              Platform
            </div>
            <h2 className="mt-2 text-3xl md:text-4xl">
              <span className="font-display italic">Everything</span> a diligence team expects —
              and controls a security team demands.
            </h2>
            <p className="mt-4 text-md leading-relaxed text-muted-foreground">
              Hover a capability to focus it, or watch the highlight cycle through the platform.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 40}>
                <button
                  type="button"
                  onMouseEnter={() => setFeatured(i)}
                  onFocus={() => setFeatured(i)}
                  onClick={() => setFeatured(i)}
                  className={cn(
                    "group h-full w-full rounded-xl border bg-card p-5 text-left transition-all duration-200",
                    featured === i
                      ? "border-accent/50 shadow-md ring-1 ring-accent/20"
                      : "hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-sm",
                  )}
                >
                  <div
                    className={cn(
                      "grid h-9 w-9 place-items-center rounded-lg transition-colors",
                      featured === i
                        ? "bg-accent text-accent-foreground"
                        : "bg-accent/10 text-accent group-hover:bg-accent group-hover:text-accent-foreground",
                    )}
                  >
                    <f.icon className="h-4 w-4" />
                  </div>
                  <div className="mt-3 text-sm font-semibold">{f.title}</div>
                  <div className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.body}</div>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Use cases — interactive tabs */}
      <section id="use-cases" className="scroll-mt-20 border-t">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <Reveal className="max-w-2xl">
            <div className="text-2xs font-semibold uppercase tracking-[0.18em] text-accent">
              Use cases
            </div>
            <h2 className="mt-2 text-3xl md:text-4xl">Built for the deals your team actually runs</h2>
            <p className="mt-4 text-md leading-relaxed text-muted-foreground">
              Select a transaction type to see how SPX structures access and control.
            </p>
          </Reveal>

          <Reveal className="mt-8" delay={60}>
            <div className="flex flex-wrap gap-2">
              {USE_CASES.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setUseCase(u.id)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm transition-all",
                    useCase === u.id
                      ? "border-accent bg-accent text-accent-foreground shadow-sm"
                      : "bg-card text-muted-foreground hover:border-accent/40 hover:text-foreground",
                  )}
                >
                  <u.icon className="h-3.5 w-3.5" />
                  {u.title}
                </button>
              ))}
            </div>

            <div
              key={activeCase.id}
              className="animate-fade-up mt-6 grid gap-6 rounded-2xl border bg-card p-6 md:grid-cols-[1.2fr_0.8fr] md:p-8"
            >
              <div>
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent/10 text-accent">
                    <activeCase.icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-semibold">{activeCase.title}</h3>
                </div>
                <p className="mt-4 text-md leading-relaxed text-muted-foreground">{activeCase.body}</p>
                <Button asChild className="mt-6 rounded-full">
                  <Link to="/login">
                    Start this workflow <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <ul className="space-y-3 self-center">
                {activeCase.points.map((p) => (
                  <li
                    key={p}
                    className="flex items-center gap-3 rounded-lg border bg-surface-2/60 px-3 py-2.5 text-sm"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Workflows */}
      <section id="workflows" className="scroll-mt-20 border-t bg-surface-2/40">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <div className="text-2xs font-semibold uppercase tracking-[0.18em] text-accent">
              Workflows
            </div>
            <h2 className="mt-2 text-3xl md:text-4xl">
              Built for the way <span className="font-display italic">deals</span> actually move.
            </h2>
            <p className="mt-4 text-md leading-relaxed text-muted-foreground">
              From first NDA to final closing binder — invitations, request lists, controlled
              Q&amp;A publication, and formal room closure are all first-class citizens.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                ["Invitations & NDA", "Token-based invites, NDA acceptance gates, and personalized watermarks."],
                ["Request lists", "Buyer-side requests tracked through submitted, accepted, or not-applicable."],
                ["Controlled Q&A", "Questions drafted, reviewed, and published to the appropriate organizations."],
                ["Formal closure", "Freeze the room, generate the closing index, and archive with full audit trail."],
              ].map(([t, b]) => (
                <li
                  key={t}
                  className="group flex gap-3 rounded-lg p-2 transition-colors hover:bg-card"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <div className="font-semibold group-hover:text-accent">{t}</div>
                    <div className="text-muted-foreground">{b}</div>
                  </div>
                  <ChevronRight className="ml-auto mt-0.5 h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </li>
              ))}
            </ul>
          </Reveal>
          <div ref={statsRef} className="grid gap-3 sm:grid-cols-2">
            <StatCard
              icon={Users}
              label="Members"
              value="42"
              hint="across 6 organizations"
              offset="-8px"
              active={statsActive}
            />
            <StatCard
              icon={Eye}
              label="Views today"
              value="318"
              hint="12 flagged for review"
              offset="8px"
              active={statsActive}
            />
            <StatCard
              icon={Lock}
              label="NDA signed"
              value="38 / 42"
              hint="4 pending acceptance"
              offset="-8px"
              active={statsActive}
            />
            <StatCard
              icon={ShieldCheck}
              label="Alerts"
              value="2"
              hint="unusual location logins"
              offset="8px"
              active={statsActive}
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <Reveal className="mx-auto max-w-2xl text-center">
            <div className="text-2xs font-semibold uppercase tracking-[0.18em] text-accent">
              How it works
            </div>
            <h2 className="mt-2 text-3xl md:text-4xl">Four steps from invite to close</h2>
          </Reveal>
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["01", "Invite", "Send a secure link with expiry, organisation, and an access template."],
              ["02", "Accept NDA", "Recipient reviews and accepts before any sensitive preview opens."],
              ["03", "Diligence", "Browse the index, open the secure viewer, raise Q&A and requests."],
              ["04", "Close", "Freeze the room, export the closing index, retain the audit trail."],
            ].map(([n, t, b], i) => (
              <Reveal key={n} delay={i * 70}>
                <li className="group h-full rounded-xl border bg-card p-6 transition-all duration-200 hover:-translate-y-1 hover:border-accent/40 hover:shadow-md">
                  <div className="font-display text-4xl text-accent/70 transition-colors group-hover:text-accent">
                    {n}
                  </div>
                  <div className="mt-3 text-sm font-semibold">{t}</div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Security */}
      <section id="security" className="scroll-mt-20 border-t bg-surface-2/40">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
            <Reveal>
              <div className="text-2xs font-semibold uppercase tracking-[0.18em] text-accent">
                Security
              </div>
              <h2 className="mt-2 text-3xl md:text-4xl">
                Designed so compliance stays in control
              </h2>
              <p className="mt-4 text-md leading-relaxed text-muted-foreground">
                Least-privilege access, session-aware viewing, and an append-only activity log give
                legal and security teams the evidence they need without slowing deal teams.
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                {[
                  "Role-based portal access for admins, managers, internals, and externals",
                  "Per-document see / view / download / clean-download controls",
                  "NDA gates before secure viewer sessions",
                  "Security alerts for unusual access patterns",
                  "Exportable audit history for counsel and auditors",
                ].map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  icon: Lock,
                  title: "Access templates",
                  body: "Apply consistent permission sets when inviting a new organisation.",
                },
                {
                  icon: Eye,
                  title: "Secure viewer",
                  body: "Preview without handing over unprotected files by default.",
                },
                {
                  icon: ScrollText,
                  title: "Audit export",
                  body: "Filter and download activity for a room or across the portal.",
                },
                {
                  icon: Clock,
                  title: "Session signals",
                  body: "Surface unusual locations and unresolved security alerts.",
                },
              ].map((c, i) => (
                <Reveal key={c.title} delay={i * 50}>
                  <div className="h-full rounded-xl border bg-card p-5 transition-all hover:border-accent/40 hover:shadow-sm">
                    <c.icon className="h-4 w-4 text-accent" />
                    <div className="mt-3 text-sm font-semibold">{c.title}</div>
                    <p className="mt-1.5 text-sm text-muted-foreground">{c.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="border-t">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <Reveal className="max-w-2xl">
            <div className="text-2xs font-semibold uppercase tracking-[0.18em] text-accent">
              Who it’s for
            </div>
            <h2 className="mt-2 text-3xl md:text-4xl">One portal, many personas</h2>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Corp Dev / M&A",
                body: "Run sell-side or buy-side rooms with staged disclosure and readiness tracking.",
              },
              {
                title: "Investors & sponsors",
                body: "Review confidential packs under NDA with clear document status.",
              },
              {
                title: "Legal & compliance",
                body: "Rely on watermarks, gates, and an immutable trail for every sensitive view.",
              },
              {
                title: "Admins",
                body: "Manage invitations, users, security alerts, and portal-wide audit logs.",
              },
            ].map((p, i) => (
              <Reveal key={p.title} delay={i * 50}>
                <div className="h-full rounded-xl border bg-surface-2/50 p-5 transition-colors hover:bg-card">
                  <div className="text-sm font-semibold">{p.title}</div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 border-t bg-surface-2/40">
        <div className="mx-auto max-w-3xl px-6 py-20">
          <Reveal className="text-center">
            <div className="text-2xs font-semibold uppercase tracking-[0.18em] text-accent">FAQ</div>
            <h2 className="mt-2 text-3xl md:text-4xl">Common questions</h2>
          </Reveal>
          <Reveal className="mt-8" delay={80}>
            <Accordion type="single" collapsible className="rounded-xl border bg-card px-4">
              {[
                {
                  q: "Who can access a data room?",
                  a: "Only invited members with active membership. External users accept an NDA when required before viewing gated documents.",
                },
                {
                  q: "Can downloads be restricted?",
                  a: "Yes. Permissions support see, view, watermarked download, and clean download independently per document and user.",
                },
                {
                  q: "Is activity recorded?",
                  a: "Views, downloads, invitation events, permission changes, and Q&A actions are written to an append-only audit log.",
                },
                {
                  q: "How do I try the demo?",
                  a: "Sign in with any seeded demo email and password “demo”, or pick a persona on the login page.",
                },
              ].map((item, i) => (
                <AccordionItem key={item.q} value={`item-${i}`}>
                  <AccordionTrigger className="text-left text-sm font-semibold hover:no-underline">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t bg-gradient-to-br from-primary to-accent text-primary-foreground">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-16 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl">
              Ready to open your <span className="font-display italic">next deal room?</span>
            </h2>
            <p className="mt-3 text-md leading-relaxed text-primary-foreground/80">
              Provision a room in minutes with per-document permissions, NDA gates, and
              personalized watermarks — then invite counterparties with confidence.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button asChild size="lg" variant="secondary" className="h-11 rounded-full px-5">
              <Link to="/login">Enter portal</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-11 rounded-full border-primary-foreground/30 bg-transparent px-5 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              onClick={() => scrollTo("features")}
            >
              Explore features
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t bg-surface-2 px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-2.5">
            <div className="grid h-7 w-7 place-items-center rounded-md bg-gradient-to-br from-accent to-primary text-accent-foreground">
              <span className="text-[9px] font-bold">SPX</span>
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              SPX Secure Data Room · Enterprise Portal
            </span>
          </div>
          <p className="max-w-xl text-2xs text-muted-foreground">
            Controlled environment. Unauthorized access is prohibited and all activity is logged.
            *SOC 2 / ISO / GDPR wording is positioning for this demo — not a certification claim.
          </p>
        </div>
      </footer>
    </div>
  );
}
