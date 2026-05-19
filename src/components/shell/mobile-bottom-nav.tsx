import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  FileText,
  FilePlus2,
  CheckSquare,
  BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { title: "Home", url: "/dashboard", icon: LayoutDashboard },
  { title: "Requests", url: "/my-requests", icon: FileText },
  { title: "New", url: "/new-request", icon: FilePlus2, primary: true },
  { title: "Approvals", url: "/approvals", icon: CheckSquare },
  { title: "Reports", url: "/reports", icon: BarChart3 },
];

export function MobileBottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:hidden"
      aria-label="Primary"
    >
      <ul className="grid grid-cols-5">
        {ITEMS.map((item) => {
          const active = pathname === item.url || pathname.startsWith(item.url + "/");
          return (
            <li key={item.url} className="flex">
              <Link
                to={item.url}
                className={cn(
                  "flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[10px]",
                  active ? "text-accent" : "text-muted-foreground",
                )}
              >
                {item.primary ? (
                  <span
                    className={cn(
                      "grid h-9 w-9 -translate-y-2 place-items-center rounded-full bg-accent text-accent-foreground shadow-md",
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                  </span>
                ) : (
                  <item.icon className="h-5 w-5" />
                )}
                <span className={cn(item.primary && "-mt-1")}>{item.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}