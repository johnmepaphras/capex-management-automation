import { createFileRoute } from "@tanstack/react-router";
import { GanttChart, Users, AlertTriangle, TrendingUp } from "lucide-react";
import { PageShell } from "@/components/shell/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export const Route = createFileRoute("/_authenticated/value-chain/project-planning")({
  component: Page,
});

const PHASES = [
  { name: "Civil & Foundation", start: 0, span: 14, progress: 100, color: "bg-accent" },
  { name: "Equipment Delivery", start: 10, span: 18, progress: 78, color: "bg-accent" },
  { name: "Mechanical Erection", start: 22, span: 14, progress: 35, color: "bg-foreground/70" },
  { name: "Electrical & Instr.", start: 28, span: 12, progress: 18, color: "bg-foreground/40" },
  { name: "Cold Commissioning", start: 36, span: 6, progress: 0, color: "bg-muted-foreground/50" },
  { name: "Hot Commissioning & SAT", start: 40, span: 8, progress: 0, color: "bg-muted-foreground/30" },
];

const WEEKS = 48;

const RISKS = [
  { id: "R-04", title: "Imported drive cards stuck in customs", impact: "High", prob: "Med", owner: "S. Kapoor" },
  { id: "R-09", title: "Monsoon delay on civil curing", impact: "Med", prob: "High", owner: "R. Pillai" },
  { id: "R-12", title: "OEM commissioning engineer visa", impact: "High", prob: "Low", owner: "N. Bhatt" },
];

function Page() {
  return (
    <PageShell
      title="Project Planning & Control"
      description="Schedule, scope, cost and risk control for in-flight CapEx projects — earned value, milestones and recovery actions."
      actions={
        <>
          <Button variant="outline" size="sm">
            <Users className="mr-1.5 h-4 w-4" /> Project Team
          </Button>
          <Button size="sm">
            <GanttChart className="mr-1.5 h-4 w-4" /> Open MS Project
          </Button>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Schedule Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">SPI 0.96</p>
            <p className="text-xs text-amber-600">2 weeks behind plan</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Cost Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">CPI 1.03</p>
            <p className="text-xs text-accent">Tracking under budget</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              % Complete
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">52%</p>
            <Progress value={52} className="mt-2 h-1.5" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Open Risks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">7</p>
            <p className="text-xs text-muted-foreground">3 high · 4 medium</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-medium">Project Gantt — Halol Robotic Coiling Line</CardTitle>
          <Badge variant="outline">FY26 · Weeks 1–48</Badge>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center text-[10px] text-muted-foreground">
              <div className="w-44 shrink-0" />
              <div className="grid flex-1 grid-cols-12">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="border-l border-border/40 pl-1">
                    W{(i + 1) * 4}
                  </div>
                ))}
              </div>
            </div>
            {PHASES.map((p) => {
              const left = (p.start / WEEKS) * 100;
              const width = (p.span / WEEKS) * 100;
              const fill = (p.progress / 100) * width;
              return (
                <div key={p.name} className="flex items-center text-xs">
                  <div className="w-44 shrink-0 truncate pr-2 font-medium">{p.name}</div>
                  <div className="relative h-6 flex-1 rounded bg-muted/40">
                    <div
                      className={`absolute top-0 h-full rounded ${p.color} opacity-30`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                    />
                    <div
                      className={`absolute top-0 h-full rounded ${p.color}`}
                      style={{ left: `${left}%`, width: `${fill}%` }}
                    />
                    <span
                      className="absolute top-0 grid h-full place-items-center text-[10px] font-medium text-foreground"
                      style={{ left: `${left + width + 0.5}%` }}
                    >
                      {p.progress}%
                    </span>
                  </div>
                </div>
              );
            })}
            <div className="flex items-center pt-2 text-[10px] text-muted-foreground">
              <div className="w-44 shrink-0" />
              <div className="relative h-2 flex-1">
                <div
                  className="absolute -top-2 h-6 w-px bg-accent"
                  style={{ left: `${(25 / WEEKS) * 100}%` }}
                  aria-hidden
                />
                <span
                  className="absolute -top-5 -translate-x-1/2 rounded bg-accent px-1.5 text-[10px] font-medium text-accent-foreground"
                  style={{ left: `${(25 / WEEKS) * 100}%` }}
                >
                  Today
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Top Risks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {RISKS.map((r) => (
              <div
                key={r.id}
                className="flex items-start justify-between gap-3 rounded-md border bg-muted/20 p-3"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-500" />
                  <div>
                    <p className="text-sm font-medium">{r.title}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {r.id} · Owner: {r.owner}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 text-[10px]">
                  <Badge variant="outline">Impact: {r.impact}</Badge>
                  <Badge variant="outline">Prob: {r.prob}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Earned Value Snapshot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: "Planned Value (PV)", value: "₹ 92.4 Cr", pct: 60 },
              { label: "Earned Value (EV)", value: "₹ 88.6 Cr", pct: 57 },
              { label: "Actual Cost (AC)", value: "₹ 86.0 Cr", pct: 55 },
            ].map((row) => (
              <div key={row.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{row.label}</span>
                  <span className="font-mono">{row.value}</span>
                </div>
                <Progress value={row.pct} className="h-1.5" />
              </div>
            ))}
            <div className="flex items-center gap-2 rounded-md bg-accent/10 p-3 text-xs text-accent">
              <TrendingUp className="h-4 w-4" />
              EAC trending ₹ 4.1 Cr under budget at completion
            </div>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
