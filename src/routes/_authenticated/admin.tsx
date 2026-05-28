import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { UsersTab } from "@/components/admin/users-tab";
import { WorkflowTab } from "@/components/admin/workflow-tab";
import { FinancialTab } from "@/components/admin/financial-tab";
import { NotificationsTab } from "@/components/admin/notifications-tab";
import { AuditTab } from "@/components/admin/audit-tab";
import { SystemTab } from "@/components/admin/system-tab";
import { IntegrationsTab } from "@/components/admin/integrations-tab";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: () => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("polycab-capex-auth");
      if (!raw) return;
      const u = JSON.parse(raw) as { role?: string };
      if (u?.role && u.role !== "Admin") {
        throw redirect({ to: "/dashboard" });
      }
    } catch {
      // ignore parse errors
    }
  },
  component: AdminPage,
});

const TABS = [
  { id: "users", label: "Users" },
  { id: "workflow", label: "Workflow Config" },
  { id: "financial", label: "Financial Settings" },
  { id: "integrations", label: "Integrations" },
  { id: "notifications", label: "Notifications" },
  { id: "audit", label: "Audit Log" },
  { id: "system", label: "System" },
] as const;

function AdminPage() {
  const [tab, setTab] = useState<string>("users");

  return (
    <div className="space-y-6 px-4 pb-10 pt-2 md:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge className="gap-1 bg-slate-900 text-white hover:bg-slate-900 border-transparent">
              <ShieldCheck className="h-3 w-3" /> Admin
            </Badge>
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Restricted area</span>
          </div>
          <h1 className="font-serif text-3xl text-foreground">Admin Console</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Manage users, approval tiers, thresholds, notifications and financial defaults for CapEx Manager.
          </p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="space-y-5">
        <TabsList className="h-auto w-full justify-start gap-1 rounded-none border-b bg-transparent p-0">
          {TABS.map((t) => (
            <TabsTrigger
              key={t.id}
              value={t.id}
              className="relative rounded-none border-b-2 border-transparent bg-transparent px-3 py-2 text-sm text-muted-foreground data-[state=active]:border-accent data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none"
            >
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="users"><UsersTab /></TabsContent>
        <TabsContent value="workflow"><WorkflowTab /></TabsContent>
        <TabsContent value="financial"><FinancialTab /></TabsContent>
        <TabsContent value="integrations"><IntegrationsTab /></TabsContent>
        <TabsContent value="notifications"><NotificationsTab /></TabsContent>
        <TabsContent value="audit"><AuditTab /></TabsContent>
        <TabsContent value="system"><SystemTab /></TabsContent>
      </Tabs>
    </div>
  );
}
