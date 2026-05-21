import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  FileText,
  FilePlus2,
  CheckSquare,
  BarChart3,
  Settings,
  Truck,
  HardHat,
  PackageCheck,
  Lock,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth";
import { PolycabLogo } from "./polycab-logo";
import { cn } from "@/lib/utils";

interface NavItem {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  adminOnly?: boolean;
}

const NAV: NavItem[] = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "My Requests", url: "/my-requests", icon: FileText },
  { title: "New Request", url: "/new-request", icon: FilePlus2 },
  { title: "Approvals", url: "/approvals", icon: CheckSquare, badge: 7 },
  { title: "Reports", url: "/reports", icon: BarChart3 },
  { title: "Admin", url: "/admin", icon: Settings, adminOnly: true },
];

interface UpcomingItem {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

const UPCOMING: UpcomingItem[] = [
  { title: "Sourcing & Vendors", subtitle: "Stage 4", icon: Truck },
  { title: "Project Execution", subtitle: "Stage 5", icon: HardHat },
  { title: "Closure & Handover", subtitle: "Stage 6", icon: PackageCheck },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { user } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const items = NAV.filter((i) => !i.adminOnly || user?.role === "Admin");

  return (
    <Sidebar collapsible="icon" className="border-r">
      <SidebarHeader className="border-b">
        <div className="flex items-center gap-3 px-1 py-2">
          <PolycabLogo />
          {!collapsed && (
            <div className="flex min-w-0 flex-col leading-tight">
              <span className="truncate font-serif text-base text-sidebar-foreground">Polycab</span>
              <span className="truncate text-[11px] uppercase tracking-wider text-muted-foreground">
                CapEx Manager
              </span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel>Workspace</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active = pathname === item.url || pathname.startsWith(item.url + "/");
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={item.title}
                      className={cn(
                        "relative h-10 rounded-md transition-colors",
                        active &&
                          "bg-sidebar-accent text-sidebar-accent-foreground before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[3px] before:rounded-r-full before:bg-accent",
                      )}
                    >
                      <Link to={item.url} className="flex items-center gap-3">
                        <item.icon className={cn("h-4 w-4 shrink-0", active && "text-accent")} />
                        {!collapsed && (
                          <>
                            <span className="flex-1 truncate text-sm">{item.title}</span>
                            {item.badge !== undefined && (
                              <Badge
                                variant="secondary"
                                className="bg-accent/15 text-accent border-0 text-[10px] font-semibold"
                              >
                                {item.badge}
                              </Badge>
                            )}
                          </>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          {!collapsed && (
            <SidebarGroupLabel className="flex items-center justify-between">
              <span>CapEx Value Chain</span>
              <span className="rounded-sm bg-accent/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-accent">
                Soon
              </span>
            </SidebarGroupLabel>
          )}
          <SidebarGroupContent>
            <SidebarMenu>
              {UPCOMING.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    tooltip={`${item.title} · Coming soon`}
                    disabled
                    className="h-10 cursor-not-allowed rounded-md opacity-60"
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {!collapsed && (
                      <>
                        <div className="flex min-w-0 flex-1 flex-col leading-tight">
                          <span className="truncate text-sm">{item.title}</span>
                          <span className="truncate text-[10px] uppercase tracking-wider text-muted-foreground">
                            {item.subtitle}
                          </span>
                        </div>
                        <Lock className="h-3 w-3 text-muted-foreground" />
                      </>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t">
        {!collapsed ? (
          <div className="px-2 py-2 text-[11px] leading-tight text-muted-foreground">
            v1.0 · Internal preview
          </div>
        ) : (
          <div className="py-2 text-center text-[10px] text-muted-foreground">v1</div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
