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
  Users,
  ClipboardList,
  GanttChart,
  BadgeCheck,
  Power,
  Wrench,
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
import { toast } from "sonner";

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
  icon: React.ComponentType<{ className?: string }>;
  children: { title: string; icon: React.ComponentType<{ className?: string }> }[];
}

const UPCOMING: UpcomingItem[] = [
  {
    title: "Sourcing & Vendors",
    icon: Truck,
    children: [
      { title: "Vendor Selection", icon: Users },
      { title: "Procurement Planning", icon: ClipboardList },
    ],
  },
  {
    title: "Project Execution",
    icon: HardHat,
    children: [
      { title: "Project Planning & Control", icon: GanttChart },
      { title: "Quality Management", icon: BadgeCheck },
    ],
  },
  {
    title: "Closure & Handover",
    icon: PackageCheck,
    children: [
      { title: "Commissioning of Machinery", icon: Power },
      { title: "Snagging & Remediation", icon: Wrench },
    ],
  },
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
            <SidebarGroupLabel>CapEx Value Chain</SidebarGroupLabel>
          )}
          <SidebarGroupContent>
            <SidebarMenu>
              {UPCOMING.map((item) => (
                <SidebarMenuItem key={item.title} className="flex-col items-stretch">
                  <SidebarMenuButton
                    tooltip={item.title}
                    onClick={() =>
                      toast(`${item.title}`, {
                        description: "Module preview — full functionality rolling out soon.",
                      })
                    }
                    className="h-10 rounded-md"
                  >
                    <item.icon className="h-4 w-4 shrink-0 text-accent" />
                    {!collapsed && (
                      <span className="flex-1 truncate text-sm font-medium">{item.title}</span>
                    )}
                  </SidebarMenuButton>
                  {!collapsed && (
                    <div className="ml-5 mt-0.5 flex flex-col gap-0.5 border-l border-sidebar-border/60 pl-2">
                      {item.children.map((child) => (
                        <button
                          key={child.title}
                          type="button"
                          onClick={() =>
                            toast(`${child.title}`, {
                              description: `Part of ${item.title} — coming soon.`,
                            })
                          }
                          className="flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        >
                          <child.icon className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{child.title}</span>
                        </button>
                      ))}
                    </div>
                  )}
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
