import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Lock, X, AlertTriangle, Activity } from "lucide-react";
import { PageShell } from "@/components/shell/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatINR } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/project/$id")({
  component: ProjectLifecyclePage,
});

type StageState = "completed" | "active" | "locked";
type GateState = "passed" | "pending" | "blocked";

interface StageNode {
  num: number;
  name: string;
  state: StageState;
  date?: string;
  progress?: number;
  url: string;
}

const STAGES: StageNode[] = [
  { num: 1, name: "Need Assessment", state: "completed", date: "12 Feb 2026", url: "/new-request" },
  { num: 2, name: "Financial Planning", state: "completed", date: "04 Mar 2026", url: "/approvals" },
  { num: 3, name: "Risk Management", state: "completed", date: "21 Mar 2026", url: "/value-chain/risk-management" },
  { num: 4, name: "Sourcing & Vendors", state: "completed", date: "18 May 2026", url: "/value-chain/vendor-selection" },
  { num: 5, name: "Project Execution", state: "active", progress: 62, url: "/value-chain/project-planning" },
  { num: 6, name: "Closure & Handover", state: "locked", url: "/value-chain/commissioning" },
  { num: 7, name: "Asset Management", state: "locked", url: "/value-chain/asset-management" },
];

const GATES: GateState[] = ["passed", "passed", "passed", "passed", "pending", "pending"];

const ACTIVITY = [
  { stage: 5, action: "ITP checkpoint cleared on Bay 7 (Mechanical Erection)", user: "R. Kulkarni", time: "2h ago" },
  { stage: 5, action: "PO milestone reached: 70% delivery against PO-HAL-2614", user: "System", time: "5h ago" },
  { stage: 5, action: "NCR-018 raised — minor surface finish on guide rollers", user: "S. Patel", time: "Yesterday" },
  { stage: 4, action: "PO-HAL-2614 issued to Schuler India (₹54.20 Cr)", user: "V. Shah", time: "18 May 2026" },
  { stage: 4, action: "Vendor scorecard finalised — Schuler awarded (score 92.4)", user: "Procurement Cell", time: "12 May 2026" },
  { stage: 3, action: "Risk register signed off by HSE & Plant Head", user: "A. Deshmukh", time: "21 Mar 2026" },
  { stage: 2, action: "CFO sign-off on Tier-3 budget envelope of ₹98.50 Cr", user: "CFO Office", time: "04 Mar 2026" },
  { stage: 1, action: "Business case approved by Plant Head, Halol", user: "Plant Head", time: "12 Feb 2026" },
];

function stageNodeClasses(state: StageState) {
  switch (state) {
    case "completed":
      return "bg-emerald-500 border-emerald-500 text-white";
    case "active":
      return "bg-accent border-accent text-accent-foreground ring-4 ring-accent/25 animate-pulse";
    case "locked":
      return "bg-muted border-border text-muted-foreground";
  }
}

function stageBadgeClasses(state: StageState) {
  switch (state) {
    case "completed":
      return "bg-emerald-500/15 text-emerald-700 border-emerald-500/30";
    case "active":
      return "bg-accent/15 text-accent border-accent/30";
    case "locked":
      return "bg-muted text-muted-foreground border-border";
  }
}

function ProjectLifecyclePage() {
  const { id } = Route.useParams();
  const overall = 58;

  return (
    <PageShell
      title="Wire Drawing Machine Upgrade — Halol Plant"
      description={`Project ${id} · Unified lifecycle view across all 7 CapEx value-chain stages`}
      actions={
        <>
          <Button variant="outline" size="sm">
            Export Dossier
          </Button>
          <Button size="sm">Open Project Charter</Button>
        </>
      }
    >
      {/* TOP ZONE — Lifecycle timeline */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">Stage-Gate Lifecycle</CardTitle>
            <span className="text-xs text-muted-foreground">
              Overall {overall}% complete · Stage 5 of 7
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-start">
            {STAGES.map((s, i) => (
              <div key={s.num} className="flex flex-1 items-start last:flex-none">
                <Link
                  to={s.url}
                  className="flex flex-col items-center gap-2 text-center group"
                >
                  <div
                    className={cn(
                      "relative flex h-12 w-12 items-center justify-center rounded-full border-2 text-sm font-semibold transition-transform group-hover:scale-105",
                      stageNodeClasses(s.state),
                    )}
                  >
                    {s.state === "completed" ? (
                      <Check className="h-5 w-5" />
                    ) : s.state === "locked" ? (
                      <Lock className="h-4 w-4" />
                    ) : (
                      s.num
                    )}
                  </div>
                  <div className="w-24">
                    <p
                      className={cn(
                        "text-[11px] font-medium leading-tight",
                        s.state === "locked" ? "text-muted-foreground" : "",
                      )}
                    >
                      Stage {s.num}
                    </p>
                    <p className="text-[11px] leading-tight text-muted-foreground">
                      {s.name}
                    </p>
                    {s.date && (
                      <p className="mt-1 text-[10px] text-emerald-600">{s.date}</p>
                    )}
                    {s.state === "active" && (
                      <p className="mt-1 text-[10px] font-medium text-accent">
                        In Progress · {s.progress}%
                      </p>
                    )}
                  </div>
                </Link>
                {i < STAGES.length - 1 && (
                  <div className="mt-5 flex flex-1 items-center px-1">
                    <div
                      className={cn(
                        "h-0.5 flex-1",
                        GATES[i] === "passed"
                          ? "bg-emerald-500/60"
                          : GATES[i] === "blocked"
                            ? "bg-destructive/60"
                            : "bg-border",
                      )}
                    />
                    <div
                      className={cn(
                        "mx-1 flex h-5 w-5 items-center justify-center rounded-full border text-[10px]",
                        GATES[i] === "passed"
                          ? "bg-emerald-500 border-emerald-500 text-white"
                          : GATES[i] === "blocked"
                            ? "bg-destructive border-destructive text-white"
                            : "bg-amber-100 border-amber-400 text-amber-700",
                      )}
                      title={`Gate ${GATES[i]}`}
                    >
                      {GATES[i] === "passed" && <Check className="h-3 w-3" />}
                      {GATES[i] === "blocked" && <X className="h-3 w-3" />}
                      {GATES[i] === "pending" && <Lock className="h-2.5 w-2.5" />}
                    </div>
                    <div
                      className={cn(
                        "h-0.5 flex-1",
                        GATES[i] === "passed"
                          ? "bg-emerald-500/60"
                          : "bg-border",
                      )}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Project completion</span>
              <span className="font-mono">{overall}%</span>
            </div>
            <Progress value={overall} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* BOTTOM ZONE — 6 summary cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Financial */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Financial Tracker
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="text-[10px] text-muted-foreground">Approved</p>
                <p className="font-serif text-base">{formatINR(985000000)}</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">Spent</p>
                <p className="font-serif text-base">{formatINR(612000000)}</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">Variance</p>
                <p className="font-serif text-base text-emerald-600">+₹0.85 Cr</p>
              </div>
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">Budget consumed</span>
                <span className="font-mono">62%</span>
              </div>
              <Progress value={62} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Timeline */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Timeline Tracker
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Planned end</span>
              <span className="font-mono">28 Oct 2026</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Revised end</span>
              <span className="font-mono">04 Nov 2026</span>
            </div>
            <div className="flex items-center justify-between rounded-md bg-destructive/10 px-3 py-2 text-sm">
              <span className="text-destructive">Schedule slip</span>
              <span className="font-semibold text-destructive">7 days behind</span>
            </div>
          </CardContent>
        </Card>

        {/* Risks */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Risk Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="rounded-md bg-destructive/10 p-2">
                <p className="font-serif text-xl text-destructive">2</p>
                <p className="text-[10px] text-destructive">High</p>
              </div>
              <div className="rounded-md bg-amber-500/10 p-2">
                <p className="font-serif text-xl text-amber-600">5</p>
                <p className="text-[10px] text-amber-600">Medium</p>
              </div>
              <div className="rounded-md bg-emerald-500/10 p-2">
                <p className="font-serif text-xl text-emerald-600">8</p>
                <p className="text-[10px] text-emerald-600">Low</p>
              </div>
              <div className="rounded-md bg-muted p-2">
                <p className="font-serif text-xl">15</p>
                <p className="text-[10px] text-muted-foreground">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Vendor */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Vendor Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Lead vendor</span>
              <span className="font-medium">Schuler India</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Contract value</span>
              <span className="font-mono">{formatINR(542000000)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Paid to date</span>
              <span className="font-mono">{formatINR(325000000)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Retention held</span>
              <span className="font-mono text-accent">{formatINR(27100000)}</span>
            </div>
          </CardContent>
        </Card>

        {/* Compliance */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Compliance Status
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-4">
            <ComplianceRing value={18} total={22} />
            <div className="text-sm">
              <p className="font-serif text-2xl">18 / 22</p>
              <p className="text-xs text-muted-foreground">items cleared</p>
              <p className="mt-1 text-[11px] text-amber-600 inline-flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" /> 4 statutory pending
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Asset */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Asset Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 text-sm">
            <Badge
              variant="outline"
              className="border-amber-400 text-amber-600"
            >
              Pending capitalisation
            </Badge>
            <div className="flex items-center justify-between pt-1">
              <span className="text-muted-foreground">Asset code</span>
              <span className="font-mono">HAL-WDM-12 (provisional)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Gross block</span>
              <span className="font-mono text-muted-foreground">—</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Net book value</span>
              <span className="font-mono text-muted-foreground">—</span>
            </div>
            <p className="pt-1 text-[11px] text-muted-foreground">
              Available after Stage 7 completion in SAP FI-AA.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Activity Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium inline-flex items-center gap-2">
            <Activity className="h-4 w-4 text-accent" /> Activity Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="relative space-y-4 border-l border-border pl-6">
            {ACTIVITY.map((a, i) => {
              const stage = STAGES.find((s) => s.num === a.stage)!;
              return (
                <li key={i} className="relative">
                  <span
                    className={cn(
                      "absolute -left-[26px] top-1 flex h-4 w-4 items-center justify-center rounded-full border text-[9px] font-semibold",
                      stage.state === "completed"
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : stage.state === "active"
                          ? "bg-accent border-accent text-accent-foreground"
                          : "bg-muted border-border text-muted-foreground",
                    )}
                  >
                    {a.stage}
                  </span>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn("text-[10px]", stageBadgeClasses(stage.state))}
                      >
                        Stage {a.stage} · {stage.name}
                      </Badge>
                      <span className="text-sm">{a.action}</span>
                    </div>
                    <span className="text-[11px] text-muted-foreground">
                      {a.user} · {a.time}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </CardContent>
      </Card>
    </PageShell>
  );
}

function ComplianceRing({ value, total }: { value: number; total: number }) {
  const pct = Math.round((value / total) * 100);
  const r = 28;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" className="shrink-0">
      <circle cx="36" cy="36" r={r} className="fill-none stroke-muted" strokeWidth="7" />
      <circle
        cx="36"
        cy="36"
        r={r}
        className="fill-none stroke-accent transition-all"
        strokeWidth="7"
        strokeDasharray={c}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 36 36)"
      />
      <text
        x="36"
        y="40"
        textAnchor="middle"
        className="fill-foreground font-serif text-sm"
      >
        {pct}%
      </text>
    </svg>
  );
}