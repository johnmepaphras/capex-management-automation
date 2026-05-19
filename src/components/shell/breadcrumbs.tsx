import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronRight, Home } from "lucide-react";

const LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  "my-requests": "My Requests",
  "new-request": "New Request",
  approvals: "Approvals",
  reports: "Reports",
  admin: "Admin",
};

export function Breadcrumbs() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const parts = pathname.split("/").filter(Boolean);

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex h-10 items-center gap-1.5 px-4 text-xs text-muted-foreground md:px-6"
    >
      <Link to="/dashboard" className="flex items-center gap-1 hover:text-foreground">
        <Home className="h-3.5 w-3.5" />
        <span className="sr-only">Home</span>
      </Link>
      {parts.map((p, i) => {
        const isLast = i === parts.length - 1;
        const label = LABELS[p] ?? p.replace(/-/g, " ");
        return (
          <span key={p} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 opacity-50" />
            <span className={isLast ? "font-medium capitalize text-foreground" : "capitalize"}>
              {label}
            </span>
          </span>
        );
      })}
    </nav>
  );
}
