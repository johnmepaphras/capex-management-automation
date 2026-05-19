import { createFileRoute } from "@tanstack/react-router";
import {
  Banknote,
  Clock,
  FileBarChart,
  Inbox,
  ArrowRight,
  ChevronRight,
  Building2,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageShell } from "@/components/shell/page-shell";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { DepartmentChart } from "@/components/dashboard/department-chart";
import { CategoryDonut } from "@/components/dashboard/category-donut";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { formatINR, pendingQueue, recentActivity } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  return (
    <PageShell
      title="Dashboard"
      description="Finance · Company-wide CapEx visibility for FY 2026."
      actions={
        <>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            FY 2026 · YTD
          </Button>
          <Button size="sm" className="gap-1.5 bg-primary hover:bg-primary/90">
            Export Report
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </>
      }
    >
      {/* Row 1 — KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={Banknote}
          label="CapEx Approved YTD"
          value="₹272.40 Cr"
          sub="across 184 approved requests"
          trend={{ dir: "up", pct: "12.4%" }}
        />
        <KpiCard
          icon={Inbox}
          label="Pending Approvals"
          value="37"
          sub="Oldest: 9 days"
          trend={{ dir: "up", pct: "8.2%" }}
          invertTrend
        />
        <KpiCard
          icon={Clock}
          label="Avg. Approval Cycle"
          value="4.7 days"
          sub="Target ≤ 5 business days"
          trend={{ dir: "down", pct: "0.6 d" }}
          invertTrend
        />
        <KpiCard
          icon={FileBarChart}
          label="Requests This Month"
          value="58"
          sub="May 2026"
          trend={{ dir: "up", pct: "9.1%" }}
        />
      </div>

      {/* Row 2 — Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
            <div>
              <CardTitle className="text-base font-semibold">
                CapEx Approved by Department
              </CardTitle>
              <p className="text-xs text-muted-foreground">Last 6 months · ₹ in Lakhs</p>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <DepartmentChart />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Budget Utilisation by Category
            </CardTitle>
            <p className="text-xs text-muted-foreground">YTD · against FY 2026 plan</p>
          </CardHeader>
          <CardContent className="pt-2">
            <CategoryDonut />
          </CardContent>
        </Card>
      </div>

      {/* Row 3 — Recent activity */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
          <div>
            <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
            <p className="text-xs text-muted-foreground">
              Latest CapEx requests across the organisation
            </p>
          </div>
          <Button variant="ghost" size="sm" className="gap-1 text-xs">
            View all <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="w-[140px] text-xs uppercase tracking-wider">
                    Request ID
                  </TableHead>
                  <TableHead className="text-xs uppercase tracking-wider">Project</TableHead>
                  <TableHead className="text-xs uppercase tracking-wider">Requestor</TableHead>
                  <TableHead className="text-xs uppercase tracking-wider">Department</TableHead>
                  <TableHead className="text-right text-xs uppercase tracking-wider">
                    Amount
                  </TableHead>
                  <TableHead className="text-xs uppercase tracking-wider">Status</TableHead>
                  <TableHead className="text-xs uppercase tracking-wider">Last Updated</TableHead>
                  <TableHead className="w-[80px] text-xs uppercase tracking-wider"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentActivity.map((row) => (
                  <TableRow key={row.id} className="hover:bg-muted/30">
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {row.id}
                    </TableCell>
                    <TableCell className="max-w-[320px]">
                      <div className="truncate font-medium text-foreground">{row.project}</div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {row.requestor}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {row.department}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {formatINR(row.amount)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={row.status} />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{row.updated}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Row 4 — Pending approvals queue */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
          <div>
            <CardTitle className="text-base font-semibold">Awaiting Your Action</CardTitle>
            <p className="text-xs text-muted-foreground">
              Requests in your approval queue, sorted by ageing
            </p>
          </div>
          <Button variant="ghost" size="sm" className="gap-1 text-xs">
            Go to approvals <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {pendingQueue.map((item) => {
            const stale = item.daysWaiting >= 5;
            return (
              <div
                key={item.id}
                className="group relative flex flex-col gap-3 rounded-lg border bg-card p-4 transition-colors hover:border-accent/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="font-mono">{item.id}</span>
                      <span className="opacity-40">·</span>
                      <span>{item.tier}</span>
                    </div>
                    <div className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
                      {item.project}
                    </div>
                    <div className="flex items-center gap-1.5 pt-1 text-xs text-muted-foreground">
                      <Building2 className="h-3 w-3" />
                      {item.requestor}
                    </div>
                  </div>
                  <span
                    className={
                      stale
                        ? "inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-600 dark:text-rose-400 ring-1 ring-inset ring-rose-500/20"
                        : "inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-400 ring-1 ring-inset ring-amber-500/25"
                    }
                  >
                    <Clock className="h-3 w-3" />
                    {item.daysWaiting}d waiting
                  </span>
                </div>

                <div className="mt-auto flex items-center justify-between border-t pt-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Amount
                    </div>
                    <div className="font-serif text-lg leading-none text-foreground">
                      {formatINR(item.amount)}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    className="gap-1 bg-accent text-accent-foreground hover:bg-accent/90"
                  >
                    Review Now <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </PageShell>
  );
}
