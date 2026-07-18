import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useData, useSession } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusPill } from "@/components/spx/StatusPill";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Eye, EyeOff, ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

const DEMO_PASSWORD = "demo";

function LoginPage() {
  const navigate = useNavigate();
  const users = useData((s) => s.users);
  const orgs = useData((s) => s.organizations);
  const logActivity = useData((s) => s.logActivity);
  const login = useSession((s) => s.login);
  const authenticated = useSession((s) => s.authenticated);

  const [email, setEmail] = useState("amara.okafor@spx.co");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>("u-admin");

  const demoUsers = useMemo(
    () =>
      users.filter((u) =>
        ["u-admin", "u-mgr", "u-int-1", "u-ext-ifc-1", "u-ext-hz-1"].includes(u.id),
      ),
    [users],
  );

  useEffect(() => {
    if (authenticated) navigate({ to: "/app" });
  }, [authenticated, navigate]);

  const completeLogin = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (!user) return;
    login(userId);
    logActivity({
      userId,
      type: "room.opened",
      targetLabel: "Portal sign-in",
      detail: `${user.email} signed in`,
      severity: "info",
    });
    toast.success(`Welcome back, ${user.name.split(" ")[0]}`);
    navigate({ to: "/app" });
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      setError("Enter your work email.");
      return;
    }
    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    const user = users.find((u) => u.email.toLowerCase() === normalized && u.active);
    if (!user) {
      setError("No active account found for that email. Try a demo persona below.");
      return;
    }
    const local = user.email.split("@")[0];
    if (password !== DEMO_PASSWORD && password !== local) {
      setError(`Invalid credentials. Use password “${DEMO_PASSWORD}” for this demo.`);
      return;
    }
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      completeLogin(user.id);
    }, 450);
  };

  const pickPersona = (id: string) => {
    const user = users.find((u) => u.id === id);
    if (!user) return;
    setSelectedId(id);
    setEmail(user.email);
    setPassword(DEMO_PASSWORD);
    setError(null);
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(70% 50% at 50% -10%, color-mix(in oklab, var(--accent) 18%, transparent), transparent 65%), radial-gradient(45% 35% at 100% 10%, color-mix(in oklab, var(--primary) 10%, transparent), transparent 70%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.22]"
        style={{
          backgroundImage:
            "linear-gradient(to right, color-mix(in oklab, var(--foreground) 5%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--foreground) 5%, transparent) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(ellipse at 50% 0%, black 30%, transparent 70%)",
        }}
      />

      <header className="flex items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-accent to-primary text-accent-foreground shadow-sm">
            <span className="text-2xs font-bold tracking-tight">SPX</span>
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-tight">SPX Secure Data Room</div>
            <div className="text-3xs uppercase tracking-[0.14em] text-muted-foreground">
              Enterprise Portal
            </div>
          </div>
        </Link>
        <Button asChild variant="ghost" size="sm" className="rounded-lg">
          <Link to="/">Back to home</Link>
        </Button>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-12 pt-4">
        <div className="grid w-full max-w-5xl gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
          <div className="hidden flex-col justify-between rounded-2xl border bg-card/80 p-8 shadow-sm backdrop-blur lg:flex">
            <div>
              <p className="text-3xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                SPX Holdings
              </p>
              <h1 className="mt-4 font-display text-4xl font-normal italic tracking-tight">
                SPX Secure Data Room
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
                Invitation-only deal rooms for M&amp;A, fundraising, and diligence — with
                permissions, NDA gates, and a full audit trail.
              </p>
            </div>
            <ul className="mt-10 space-y-3 text-sm text-muted-foreground">
              {[
                "Per-document access and watermarked viewing",
                "NDA acceptance before secure preview",
                "Every sign-in and document action is audited",
              ].map((t) => (
                <li key={t} className="flex gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-file-accent" />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-2xs text-muted-foreground">
              Demo: any seeded email · password{" "}
              <code className="rounded bg-muted px-1 py-px font-mono">{DEMO_PASSWORD}</code>
            </p>
          </div>

          <div className="animate-fade-up rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
            <div className="lg:hidden">
              <p className="text-3xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                SPX Secure Data Room
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight">Sign in</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Use your work email or pick a demo persona.
              </p>
            </div>
            <div className="hidden lg:block">
              <h2 className="text-xl font-semibold tracking-tight">Sign in</h2>
              <p className="mt-1 text-sm text-muted-foreground">Continue to your deal rooms.</p>
            </div>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div>
                <Label htmlFor="email" className="text-xs">
                  Work email
                </Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 h-10 rounded-lg"
                  placeholder="you@company.com"
                />
              </div>
              <div>
                <Label htmlFor="password" className="text-xs">
                  Password
                </Label>
                <div className="relative mt-1.5">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-10 rounded-lg pr-10"
                    placeholder={`Try “${DEMO_PASSWORD}”`}
                  />
                  <button
                    type="button"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-[color-mix(in_oklab,var(--destructive)_8%,transparent)] px-3 py-2 text-xs text-destructive"
                >
                  {error}
                </div>
              )}

              <Button type="submit" className="h-10 w-full rounded-lg" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign in <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="my-6 flex items-center gap-3 text-2xs uppercase tracking-wider text-muted-foreground">
              <div className="h-px flex-1 bg-border" />
              Or continue as demo persona
              <div className="h-px flex-1 bg-border" />
            </div>

            <ul className="space-y-1.5">
              {demoUsers.map((u) => {
                const org = orgs.find((o) => o.id === u.orgId);
                const active = selectedId === u.id;
                return (
                  <li key={u.id}>
                    <button
                      type="button"
                      onClick={() => pickPersona(u.id)}
                      className={cn(
                        "interactive-row flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left",
                        active ? "border-file-accent/40 bg-file-accent/5" : "hover:bg-muted/50",
                      )}
                    >
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary to-accent text-2xs font-semibold text-primary-foreground">
                        {u.name
                          .split(" ")
                          .map((w) => w[0])
                          .slice(0, 2)
                          .join("")}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">{u.name}</div>
                        <div className="truncate text-2xs text-muted-foreground">
                          {org?.name} · {u.email}
                        </div>
                      </div>
                      <StatusPill
                        tone={
                          u.role === "admin"
                            ? "danger"
                            : u.role === "manager"
                              ? "info"
                              : u.role === "internal"
                                ? "neutral"
                                : "nda"
                        }
                      >
                        {u.role}
                      </StatusPill>
                    </button>
                  </li>
                );
              })}
            </ul>

            <Button
              type="button"
              variant="outline"
              className="mt-3 h-10 w-full rounded-lg"
              disabled={!selectedId || loading}
              onClick={() => {
                if (!selectedId) return;
                setPassword(DEMO_PASSWORD);
                setLoading(true);
                window.setTimeout(() => {
                  setLoading(false);
                  completeLogin(selectedId);
                }, 350);
              }}
            >
              Continue with selected persona
            </Button>

            <p className="mt-6 text-center text-2xs text-muted-foreground">
              Unauthorized access is prohibited. All activity is logged.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
