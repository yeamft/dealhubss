import { useRouterState } from "@tanstack/react-router";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Subtle route-enter animation. Keyed by pathname so each navigation re-triggers. */
export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div key={pathname} className={cn("animate-fade-up", className)}>
      {children}
    </div>
  );
}
