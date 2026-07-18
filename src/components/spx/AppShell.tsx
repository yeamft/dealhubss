import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  useData,
  useSession,
  useCurrentUser,
  visibleRooms,
  canAccessAdmin,
  isInternalRole,
} from "@/lib/store";
import {
  Home,
  FolderLock,
  Users,
  ShieldAlert,
  ScrollText,
  ChevronRight,
  Bell,
  LogOut,
  Building2,
  PanelLeftClose,
  PanelLeft,
  Menu,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/spx/StatusPill";
import { CommandPalette } from "@/components/spx/CommandPalette";
import { PageTransition } from "@/components/spx/PageTransition";
import { UploadTray } from "@/components/spx/UploadTray";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const me = useCurrentUser();
  const users = useData((s) => s.users);
  const orgs = useData((s) => s.organizations);
  const securityAlerts = useData((s) => s.securityAlerts);
  const alerts = useMemo(() => securityAlerts.filter((a) => !a.resolved), [securityAlerts]);
  const setUser = useSession((s) => s.setUser);
  const logout = useSession((s) => s.logout);
  const navigate = useNavigate();
  const collapsed = useSession((s) => s.sidebarCollapsed);
  const setCollapsed = useSession((s) => s.setSidebarCollapsed);
  const activeOrgId = useSession((s) => s.activeOrgId);
  const setActiveOrg = useSession((s) => s.setActiveOrg);
  const rooms = visibleRooms(me.id, useData.getState());
  const org = orgs.find((o) => o.id === (activeOrgId ?? me.orgId));
  const [mobileOpen, setMobileOpen] = useState(false);

  const mainNav = [
    { to: "/app", label: "Dashboard", icon: Home, exact: true },
    { to: "/app/rooms", label: "Data Rooms", icon: FolderLock },
    { to: "/app/admin/invitations", label: "Invitations", icon: Users },
  ] as const;

  const adminNav = canAccessAdmin(me.role)
    ? ([
        { to: "/app/admin/users", label: "User Management", icon: Users },
        {
          to: "/app/admin/security",
          label: "Security Center",
          icon: ShieldAlert,
          badge: alerts.length || undefined,
        },
        { to: "/app/admin/audit", label: "Audit Log", icon: ScrollText },
      ] as const)
    : [];

  const isActive = (to: string, exact?: boolean) =>
    exact ? pathname === to : pathname === to || pathname.startsWith(to + "/");

  const crumbs = useMemo(() => buildBreadcrumbs(pathname, rooms), [pathname, rooms]);

  const NavBody = ({ onNavigate }: { onNavigate?: () => void }) => (
    <>
      <div className={cn("flex items-center gap-2.5 px-3 py-4", collapsed && "justify-center px-2")}>
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-accent to-primary text-accent-foreground shadow-sm">
          <span className="text-2xs font-bold tracking-tight">SPX</span>
        </div>
        {!collapsed && (
          <div className="min-w-0 leading-tight">
            <div className="truncate text-sm font-semibold text-foreground">Secure Data Room</div>
            <div className="truncate text-3xs uppercase tracking-wider text-muted-foreground">
              {org?.name ?? "Enterprise Portal"}
            </div>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto scroll-thin px-2 py-1">
        {!collapsed && <div className="overline-label px-2 pb-1.5">Main</div>}
        {mainNav.map((n) => {
          const active = isActive(n.to, "exact" in n ? n.exact : false);
          return (
            <Link
              key={n.to}
              to={n.to}
              onClick={onNavigate}
              title={n.label}
              className={cn(
                "group my-0.5 flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-150",
                collapsed && "justify-center px-2",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-[inset_2px_0_0_var(--sidebar-primary)]"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
              )}
            >
              <n.icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  active ? "text-sidebar-primary" : "text-sidebar-foreground/50 group-hover:text-sidebar-primary",
                )}
              />
              {!collapsed && <span className="flex-1 truncate">{n.label}</span>}
            </Link>
          );
        })}

        {adminNav.length > 0 && (
          <>
            {!collapsed && <div className="overline-label mt-4 px-2 pb-1.5">Administration</div>}
            {collapsed && <div className="my-2 border-t border-sidebar-border" />}
            {adminNav.map((n) => {
              const active = isActive(n.to);
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  onClick={onNavigate}
                  title={n.label}
                  className={cn(
                    "group my-0.5 flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-150",
                    collapsed && "justify-center px-2",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-[inset_2px_0_0_var(--sidebar-primary)]"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60",
                  )}
                >
                  <n.icon className={cn("h-4 w-4 shrink-0", active && "text-sidebar-primary")} />
                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate">{n.label}</span>
                      {"badge" in n && n.badge ? (
                        <span className="rounded-full bg-destructive px-1.5 py-px text-3xs font-semibold text-destructive-foreground">
                          {n.badge}
                        </span>
                      ) : null}
                    </>
                  )}
                </Link>
              );
            })}
          </>
        )}

        {!collapsed && (
          <>
            <div className="overline-label mt-4 px-2 pb-1.5">My Rooms</div>
            {rooms.slice(0, 8).map((r) => {
              const active = pathname.includes(`/rooms/${r.id}`);
              return (
                <Link
                  key={r.id}
                  to="/app/rooms/$roomId"
                  params={{ roomId: r.id }}
                  onClick={onNavigate}
                  className={cn(
                    "my-0.5 flex items-start gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50",
                  )}
                >
                  <ChevronRight className={cn("mt-0.5 h-3 w-3 shrink-0", active && "text-sidebar-primary")} />
                  <span className="line-clamp-2">{r.name}</span>
                </Link>
              );
            })}
          </>
        )}
      </nav>

      <div className="border-t border-sidebar-border p-2">
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-2 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          {!collapsed && <span>Collapse</span>}
        </button>
        {!collapsed && (
          <div className="px-2 pb-1 text-3xs text-sidebar-foreground/50">SPX SDR · Demo · Restricted</div>
        )}
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 md:flex",
          collapsed ? "w-[68px]" : "w-64",
        )}
      >
        <NavBody />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
          </SheetHeader>
          <div className="flex h-full flex-col">
            <NavBody onNavigate={() => setMobileOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-surface/90 px-3 backdrop-blur-md sm:gap-3 sm:px-5">
          <Button
            variant="ghost"
            size="sm"
            className="h-9 w-9 p-0 md:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <Menu className="h-4 w-4" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="hidden h-9 max-w-[200px] gap-1.5 rounded-lg lg:inline-flex">
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{org?.name ?? "Organization"}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64">
              <DropdownMenuLabel>Active organization</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setActiveOrg(null)}>
                My organization ({orgs.find((o) => o.id === me.orgId)?.name})
              </DropdownMenuItem>
              {isInternalRole(me.role) &&
                orgs.map((o) => (
                  <DropdownMenuItem key={o.id} onClick={() => setActiveOrg(o.id)}>
                    {o.name}
                    <span className="ml-auto text-2xs text-muted-foreground">{o.type}</span>
                  </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="min-w-0 flex-1">
            <CommandPalette />
          </div>

          <Link
            to="/app/admin/security"
            className="relative rounded-lg p-2 transition-colors hover:bg-muted"
            title="Notifications"
          >
            <Bell className="h-4 w-4" />
            {alerts.length > 0 && (
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-accent ring-2 ring-surface" />
            )}
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-10 gap-2 rounded-lg px-2 text-xs hover:bg-muted">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-primary to-accent text-2xs font-semibold text-primary-foreground shadow-sm">
                  {me.name
                    .split(" ")
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join("")}
                </div>
                <div className="hidden text-left leading-tight sm:block">
                  <div className="text-xs font-semibold">{me.name}</div>
                  <div className="text-3xs capitalize text-muted-foreground">
                    {me.role} · demo persona
                  </div>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel>Switch demo persona</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {users.map((u) => {
                const o = orgs.find((oo) => oo.id === u.orgId);
                return (
                  <DropdownMenuItem
                    key={u.id}
                    onClick={() => setUser(u.id)}
                    className="flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-medium">{u.name}</div>
                      <div className="text-3xs text-muted-foreground">{o?.name}</div>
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
                  </DropdownMenuItem>
                );
              })}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => {
                  logout();
                  navigate({ to: "/login" });
                }}
              >
                <LogOut className="mr-2 h-3.5 w-3.5" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        {crumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1 border-b bg-surface/50 px-5 py-2 text-xs text-muted-foreground"
          >
            {crumbs.map((c, i) => (
              <span key={c.to + c.label} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="h-3 w-3 opacity-40" />}
                {i === crumbs.length - 1 || !c.to ? (
                  <span className="font-medium text-foreground">{c.label}</span>
                ) : (
                  <Link to={c.to as "/app"} className="hover:text-foreground">
                    {c.label}
                  </Link>
                )}
              </span>
            ))}
          </nav>
        )}

        {alerts.some((a) => a.severity === "critical") && (
          <div className="border-b border-[color-mix(in_oklab,var(--destructive)_35%,transparent)] bg-[color-mix(in_oklab,var(--destructive)_10%,transparent)] px-5 py-2 text-xs text-[color:var(--destructive)]">
            <strong className="font-semibold">Security Alert:</strong>{" "}
            {alerts.find((a) => a.severity === "critical")?.message}
            <Link to="/app/admin/security" className="ml-2 underline">
              Review
            </Link>
          </div>
        )}

        <main className="min-w-0 flex-1">
          <PageTransition>{children}</PageTransition>
        </main>

        <footer className="border-t bg-surface-2 px-5 py-2.5 text-2xs text-muted-foreground">
          Immutable audit logging is enforced. All actions are recorded. Watermarked personalization applies to secure
          viewing sessions. Compliance badges shown in-product are positioning only — not certifications.
        </footer>
      </div>

      <UploadTray />
    </div>
  );
}

function buildBreadcrumbs(pathname: string, rooms: { id: string; name: string }[]) {
  const parts: { label: string; to?: string }[] = [{ label: "Home", to: "/app" }];
  if (pathname === "/app" || pathname === "/app/") return [];
  if (pathname.startsWith("/app/rooms")) {
    parts.push({ label: "Data Rooms", to: "/app/rooms" });
    const m = pathname.match(/\/app\/rooms\/([^/]+)/);
    if (m) {
      const room = rooms.find((r) => r.id === m[1]);
      parts.push({ label: room?.name ?? m[1], to: `/app/rooms/${m[1]}` });
      const rest = pathname.replace(`/app/rooms/${m[1]}`, "").replace(/^\//, "");
      if (rest) {
        const seg = rest.split("/")[0];
        const labels: Record<string, string> = {
          documents: "Files",
          "dd-index": "Document Index",
          requests: "Requests",
          qa: "Q&A",
          members: "People",
          permissions: "Access",
          activity: "Activity",
          analytics: "Analytics",
          reports: "Reports",
          settings: "Settings",
        };
        parts.push({ label: labels[seg] ?? seg });
      }
    }
  } else if (pathname.includes("/admin/invitations")) parts.push({ label: "Invitations" });
  else if (pathname.includes("/admin/users")) parts.push({ label: "User Management" });
  else if (pathname.includes("/admin/security")) parts.push({ label: "Security Center" });
  else if (pathname.includes("/admin/audit")) parts.push({ label: "Audit Log" });
  return parts;
}
