import { createFileRoute, Outlet, redirect, useRouterState } from "@tanstack/react-router";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/shell/app-sidebar";
import { AppTopbar } from "@/components/shell/app-topbar";
import { AppFooter } from "@/components/shell/app-footer";
import { Breadcrumbs } from "@/components/shell/breadcrumbs";
import { MobileBottomNav } from "@/components/shell/mobile-bottom-nav";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: ({ location }) => {
    if (typeof window === "undefined") return;
    if (!localStorage.getItem("polycab-capex-auth")) {
      throw redirect({ to: "/login", search: { redirect: location.href } });
    }
  },
  component: AuthedLayout,
});

function AuthedLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <SidebarInset className="flex min-h-screen flex-1 flex-col">
          <AppTopbar />
          <Breadcrumbs />
          <main className="flex-1 pb-20 md:pb-0">
            <div key={pathname} className="page-enter">
              <Outlet />
            </div>
          </main>
          <AppFooter />
          <MobileBottomNav />
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
