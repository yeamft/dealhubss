import { createFileRoute, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/spx/AppShell";
import { useSession } from "@/lib/store";
import { useEffect } from "react";

export const Route = createFileRoute("/app")({
  beforeLoad: () => {
    // Client-persisted session — check on navigation when available
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("spx-session-v3");
        if (raw) {
          const parsed = JSON.parse(raw);
          const auth = parsed?.state?.authenticated;
          if (!auth) {
            throw redirect({ to: "/login" });
          }
        } else {
          throw redirect({ to: "/login" });
        }
      } catch (e) {
        if (e && typeof e === "object" && "to" in e) throw e;
        throw redirect({ to: "/login" });
      }
    }
  },
  component: AppLayout,
});

function AppLayout() {
  const authenticated = useSession((s) => s.authenticated);
  const navigate = useNavigate();

  useEffect(() => {
    if (!authenticated) {
      navigate({ to: "/login" });
    }
  }, [authenticated, navigate]);

  if (!authenticated) {
    return (
      <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
        Redirecting to sign in…
      </div>
    );
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
