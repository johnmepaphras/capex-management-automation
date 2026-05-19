import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Download,
  FileSpreadsheet,
  FileText,
  Sparkles,
  TrendingUp,
  Wallet,
  Timer,
  Building2,
  PieChart as PieIcon,
  BarChart3,
  ChevronRight,
} from "lucide-react";
import { PageShell } from "@/components/shell/page-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MonthlyTrendChart } from "@/components/reports/monthly-trend-chart";
import { CategoryQuarterChart } from "@/components/reports/category-quarter-chart";
import { TopDepartmentsChart } from "@/components/reports/top-departments-chart";
import { Sparkline } from "@/components/reports/sparkline";
import { ReportsTable } from "@/components/reports/reports-table";
import {
  DATE_PRESETS,
  buildReportRows,
  financialKpis,
  portfolioSummary,
  standardReports,
  type DatePreset,
} from "@/lib/reports-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/reports")({
  component: Page,
});

function Page() {
  const [preset, setPreset] = useState<DatePreset>("this-fy");
  const rows = useMemo(() => buildReportRows(), []);

  return (
    <PageShell
      title="Reports & Analytics"
      description="Portfolio-wide CapEx performance, audit-grade financial reporting, and exportable data for Finance and the CFO."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-md border bg-card pl-2 pr-1 py-1 text-sm">
            <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
            <Select value={preset} onValueChange={(v) => setPreset(v as DatePreset)}>
              <SelectTrigger className="h-7 border-0 bg-transparent px-1 text-xs shadow-none focus:ring-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {DATE_PRESETS.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Download className="mr-2 h-4 w-4" /> Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem>
                <FileSpreadsheet className="mr-2 h-4 w-4" /> Export as XLSX
              </DropdownMenuItem>
              <DropdownMenuItem>
                <FileText className="mr-2 h-4 w-4" /> Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      }
    >
      <PortfolioBanner />
      <ChartsRow />
      <FinancialRow />
      <StandardReportsGrid />
      <DetailedDataSection rowCount={rows.length}>
        <ReportsTable rows={rows} />
      </DetailedDataSection>
    </PageShell>
  );
}

/* ---------- Section 1: Portfolio banner ---------- */

function PortfolioBanner() {
  const s = portfolioSummary;
  const items = [
    {
      label: "Total Capex Approved",
      value: `₹${s.totalApprovedCr.toFixed(1)} Cr`,
      trend: s.trends.totalApproved,
      good: true,
    },
    {
      label: "Total Requests",
      value: s.totalRequests.toString(),
      trend: s.trends.totalRequests,
      good: true,
    },
    {
      label: "Approval Rate",
      value: `${s.approvalRatePct.toFixed(1)}%`,
      trend: s.trends.approvalRate,
      good: true,
    },
    {
      label: "Avg Cycle Time",
      value: `${s.avgCycleDays.toFixed(1)} days`,
      trend: s.trends.avgCycle,
      good: true, // down arrow = improvement
    },
  ];

  return (
    <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-primary via-primary to-[color-mix(in_oklch,var(--primary)_85%,var(--accent))] text-primary-foreground shadow-lg">
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/25 blur-3xl" />
      <div className="absolute -bottom-32 -left-16 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
      <div className="relative grid gap-6 p-6 md:p-8 lg:grid-cols-4">
        {items.map((it, i) => (
          <div
            key={it.label}
            className={cn(
              "space-y-2",
              i > 0 && "lg:border-l lg:border-primary-foreground/15 lg:pl-6",
            )}
          >
            <div className="text-[11px] font-medium uppercase tracking-wider text-primary-foreground/70">
              {it.label}
            </div>
            <div className="font-serif text-4xl leading-none tracking-tight">{it.value}</div>
            <div className="flex items-center gap-1.5 text-xs text-primary-foreground/80">
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium",
                  it.good
                    ? "bg-emerald-400/20 text-emerald-200"
                    : "bg-rose-400/20 text-rose-200",
                )}
              >
                {it.trend.dir === "up" ? (
                  <ArrowUpRight className="h-3 w-3" />
                ) : (
                  <ArrowDownRight className="h-3 w-3" />
                )}
                {it.trend.pct}
              </span>
              vs same period LY
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Section 2: Charts row ---------- */

function ChartsRow() {
  return (
    <section className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-1">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold">Monthly Capex Approved</CardTitle>
              <p className="text-xs text-muted-foreground">Trailing 12 months · ₹ Crores</p>
            </div>
            <TrendingUp className="h-4 w-4 text-accent" />
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <MonthlyTrendChart />
        </CardContent>
      </Card>

      <Card className="lg:col-span-1">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold">Capex by Category</CardTitle>
              <p className="text-xs text-muted-foreground">Per quarter, current FY</p>
            </div>
            <PieIcon className="h-4 w-4 text-accent" />
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <CategoryQuarterChart />
        </CardContent>
      </Card>

      <Card className="lg:col-span-1">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold">Top 5 Departments</CardTitle>
              <p className="text-xs text-muted-foreground">By approved Capex YTD</p>
            </div>
            <BarChart3 className="h-4 w-4 text-accent" />
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <TopDepartmentsChart />
        </CardContent>
      </Card>
    </section>
  );
}

/* ---------- Section 3: Financial KPI row ---------- */

function FinancialRow() {
  const k = financialKpis;
  const cards = [
    {
      icon: TrendingUp,
      label: "Weighted Average ROI",
      value: `${k.weightedRoiPct.toFixed(1)}%`,
      note: "Across approved projects, weighted by capex.",
      spark: k.roiSpark,
      invert: false,
    },
    {
      icon: Wallet,
      label: "Portfolio NPV",
      value: `₹${k.portfolioNpvCr.toFixed(1)} Cr`,
      note: "@ 10% discount rate, sum of approved NPVs.",
      spark: k.npvSpark,
      invert: false,
    },
    {
      icon: Timer,
      label: "Average Payback Period",
      value: `${k.avgPaybackYears.toFixed(1)} yrs`,
      note: "Mean across approved projects with positive net.",
      spark: k.paybackSpark,
      invert: true,
    },
  ];
  return (
    <section className="grid gap-4 md:grid-cols-3">
      {cards.map((c) => (
        <Card key={c.label}>
          <CardContent className="space-y-3 p-5">
            <div className="flex items-start justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {c.label}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent/10 text-accent">
                <c.icon className="h-4 w-4" />
              </span>
            </div>
            <div className="font-serif text-3xl leading-none tracking-tight text-accent">
              {c.value}
            </div>
            <Sparkline data={c.spark} invert={c.invert} />
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{c.note}</span>
              <button className="inline-flex items-center gap-0.5 font-medium text-accent hover:underline">
                View breakdown <ChevronRight className="h-3 w-3" />
              </button>
            </div>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

/* ---------- Section 4: Standard reports grid ---------- */

function StandardReportsGrid() {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-accent" />
        <h2 className="font-serif text-xl text-foreground">Standard Reports</h2>
        <span className="text-xs text-muted-foreground">Pre-built · ready to generate</span>
      </div>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {standardReports.map((r) => (
          <Card key={r.id} className="group flex flex-col transition-shadow hover:shadow-md">
            <CardContent className="flex flex-1 flex-col gap-3 p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                  <FileText className="h-4 w-4" />
                </span>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold leading-tight text-foreground">{r.title}</h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">{r.description}</p>
                </div>
              </div>
              <div className="mt-auto flex items-center justify-between border-t pt-3">
                <span className="text-[11px] text-muted-foreground">
                  Last generated · {r.lastGenerated}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 border-accent/40 text-xs text-accent hover:bg-accent hover:text-accent-foreground"
                >
                  Generate
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

/* ---------- Section 5: Detailed data table ---------- */

function DetailedDataSection({ rowCount, children }: { rowCount: number; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <Building2 className="h-4 w-4 text-accent" />
        <h2 className="font-serif text-xl text-foreground">Detailed Submission Data</h2>
        <span className="text-xs text-muted-foreground">{rowCount} records · all statuses</span>
      </div>
      {children}
    </section>
  );
}