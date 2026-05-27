import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  FileText,
  FilePlus2,
  CheckSquare,
  BarChart3,
  Settings,
  Workflow,
  Lock,
  Check,
  ClipboardList,
  Wallet,
  ShieldAlert,
  Truck,
  HardHat,
  PackageCheck,
  Boxes,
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
  { title: "Project Lifecycle", url: "/project/PCB-2026-047", icon: Workflow },
  { title: "My Requests", url: "/my-requests", icon: FileText },
  { title: "New Request", url: "/new-request", icon: FilePlus2 },
  { title: "Approvals", url: "/approvals", icon: CheckSquare, badge: 7 },
  { title: "Reports", url: "/reports", icon: BarChart3 },
  { title: "Admin", url: "/admin", icon: Settings, adminOnly: true },
];

type StageStatus = "completed" | "active" | "unlocked" | "locked";

interface StageItem {
  num: number;
  title: string;
  url: string;
  status: StageStatus;
  icon: React.ComponentType<{ className?: string }>;
  children?: { title: string; url: string }[];
}

const STAGES: StageItem[] = [
  { num: 1, title: "Need Assessment", url: "/new-request", status: "completed", icon: ClipboardList },
  { num: 2, title: "Financial Planning", url: "/approvals", status: "completed", icon: Wallet },
  { num: 3, title: "Risk Management", url: "/value-chain/risk-management", status: "active", icon: ShieldAlert },
  {
    num: 4,
    title: "Sourcing & Vendors",
    url: "/value-chain/vendor-selection",
    status: "unlocked",
    icon: Truck,
    children: [
      { title: "Vendor Selection", url: "/value-chain/vendor-selection" },
      { title: "Procurement Planning", url: "/value-chain/procurement-planning" },
    ],
  },
  {
    num: 5,
    title: "Project Execution",
    url: "/value-chain/project-planning",
    status: "unlocked",
    icon: HardHat,
  },
  {
    num: 6,
    title: "Closure & Handover",
    url: "/value-chain/snagging",
    status: "unlocked",
    icon: PackageCheck,
  },
  { num: 7, title: "Asset Management", url: "/value-chain/asset-management", status: "unlocked", icon: Boxes },
];

function stageBadgeClasses(status: StageStatus) {
  switch (status) {
    case "completed":
      return "bg-emerald-500 text-white border-emerald-500";
    case "active":
      return "bg-accent text-accent-foreground border-accent ring-2 ring-accent/30";
    case "locked":
      return "bg-muted text-muted-foreground border-border";
    default:
      return "bg-background text-foreground border-border";
  }
}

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
              {STAGES.map((stage) => {
                const locked = stage.status === "locked";
                const active =
                  pathname === stage.url || pathname.startsWith(stage.url + "/");
                const badge = (
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold",
                      stageBadgeClasses(stage.status),
                    )}
                  >
                    {stage.status === "completed" ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      stage.num
                    )}
                  </span>
                );
                const inner = (
                  <div className="flex w-full items-center gap-2.5">
                    {badge}
                    {!collapsed && (
                      <>
                        <stage.icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            stage.status === "active"
                              ? "text-accent"
                              : stage.status === "completed"
                                ? "text-emerald-600"
                                : "text-muted-foreground",
                          )}
                        />
                        <span
                          className={cn(
                            "flex-1 truncate text-sm",
                            locked ? "text-muted-foreground" : "",
                            stage.status === "active" && "font-medium",
                          )}
                        >
                          {stage.title}
                        </span>
                        {locked && (
                          <Lock className="h-3 w-3 shrink-0 text-muted-foreground" />
                        )}
                      </>
                    )}
                  </div>
                );
                return (
                  <SidebarMenuItem key={stage.num} className="flex-col items-stretch">
                    <SidebarMenuButton
                      asChild={!locked}
                      isActive={active}
                      tooltip={`Stage ${stage.num} — ${stage.title}`}
                      className={cn(
                        "h-10 rounded-md",
                        locked && "cursor-not-allowed opacity-60 hover:bg-transparent",
                      )}
                    >
                      {locked ? (
                        <div>{inner}</div>
                      ) : (
                        <Link to={stage.url}>{inner}</Link>
                      )}
                    </SidebarMenuButton>
                    {!collapsed && stage.children && (
                      <div className="ml-8 mt-0.5 flex flex-col gap-0.5 border-l border-sidebar-border/60 pl-2">
                        {stage.children.map((child) => (
                          <Link
                            key={child.url}
                            to={child.url}
                            className={cn(
                              "flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                              pathname === child.url
                                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                                : "text-muted-foreground",
                            )}
                          >
                            <span className="truncate">{child.title}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </SidebarMenuItem>
                );
              })}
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
