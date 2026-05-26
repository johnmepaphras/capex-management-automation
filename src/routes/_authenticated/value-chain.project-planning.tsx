import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileUp,
  Minus,
  Plus,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageShell } from "@/components/shell/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { formatINR } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/value-chain/project-planning")({
  component: Page,
});

// ── Header / project meta ────────────────────────────────────────────────────
const PROJECT = {
  name: "Wire Drawing Machine Upgrade — Halol Plant",
  id: "PCB-2026-047",
};

// ── Module A — Milestones ────────────────────────────────────────────────────
type MStatus = "Completed" | "In Progress" | "Not Started" | "Delayed";

interface Milestone {
  id: string;
  name: string;
  planned: string;
  actual: string | null;
  status: MStatus;
  percent: number;
  owner: string;
}

const MILESTONES_INIT: Milestone[] = [
  { id: "M1", name: "Civil Foundation Handover", planned: "2026-02-14", actual: "2026-02-12", status: "Completed", percent: 100, owner: "R. Pillai" },
  { id: "M2", name: "Equipment Delivery — Schuler Line", planned: "2026-04-10", actual: "2026-04-22", status: "Delayed", percent: 100, owner: "S. Kapoor" },
  { id: "M3", name: "Mechanical Erection", planned: "2026-06-05", actual: null, status: "In Progress", percent: 62, owner: "M. Joshi" },
  { id: "M4", name: "Electrical & Instrumentation", planned: "2026-07-20", actual: null, status: "In Progress", percent: 28, owner: "A. Verma" },
  { id: "M5", name: "Cold Commissioning", planned: "2026-08-30", actual: null, status: "Not Started", percent: 0, owner: "N. Bhatt" },
  { id: "M6", name: "Hot Commissioning & SAT", planned: "2026-09-25", actual: null, status: "Not Started", percent: 0, owner: "N. Bhatt" },
];

const BUDGET = { approved: 142_500_000, consumed: 118_300_000 };
const SCHEDULE = {
  originalEnd: "2026-09-25",
  revisedEnd: "2026-10-12",
  varianceDays: 17,
  reason: "Imported drive cards held in customs for 12 days; monsoon affected civil curing window.",
};

function msStatusPill(s: MStatus) {
  const map: Record<MStatus, string> = {
    Completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
    "In Progress": "bg-sky-100 text-sky-800 border-sky-200",
    "Not Started": "bg-muted text-muted-foreground border-border",
    Delayed: "bg-red-100 text-red-800 border-red-200",
  };
  return map[s];
}

// ── Module B — Quality ───────────────────────────────────────────────────────
type QResult = "Pass" | "Fail" | "Pass with Obs" | "Pending";
interface Checkpoint {
  id: string;
  name: string;
  milestone: string;
  date: string;
  inspector: string;
  result: QResult;
  ncrId?: string;
  reinspection?: "Scheduled" | "Cleared" | "Pending" | "N/A";
  observation?: string;
  corrective?: string;
}

const CHECKS_INIT: Checkpoint[] = [
  { id: "Q-01", name: "Foundation Bolt Torque Check", milestone: "M1", date: "2026-02-13", inspector: "R. Pillai", result: "Pass", reinspection: "N/A" },
  { id: "Q-02", name: "Drive Panel FAT — Schuler", milestone: "M2", date: "2026-04-23", inspector: "S. Kapoor", result: "Pass with Obs", ncrId: "NCR-002", reinspection: "Cleared", observation: "Two CB labels mismatched with SLD; corrected on-site.", corrective: "Update SLD revision; re-label by 28-Apr." },
  { id: "Q-03", name: "Bull Block Alignment Survey", milestone: "M3", date: "2026-05-30", inspector: "M. Joshi", result: "Fail", ncrId: "NCR-005", reinspection: "Scheduled", observation: "Lateral runout 0.18 mm exceeds 0.10 mm OEM spec on block #3.", corrective: "Re-shim bedplate, repeat laser alignment by 06-Jun." },
  { id: "Q-04", name: "Earth Pit Resistance", milestone: "M4", date: "2026-06-12", inspector: "A. Verma", result: "Pass", reinspection: "N/A" },
  { id: "Q-05", name: "Lube System Pressure Test", milestone: "M3", date: "2026-06-18", inspector: "M. Joshi", result: "Pending", reinspection: "Pending" },
];

interface NCR {
  id: string;
  checkpoint: string;
  description: string;
  severity: "Minor" | "Major" | "Critical";
  responsible: string;
  action: string;
  status: "Open" | "Closed";
  closedOn?: string;
}

const NCR_INIT: NCR[] = [
  { id: "NCR-002", checkpoint: "Q-02", description: "Drive panel labels mismatch SLD.", severity: "Minor", responsible: "Schuler India", action: "Re-label & revise SLD", status: "Closed", closedOn: "2026-04-28" },
  { id: "NCR-005", checkpoint: "Q-03", description: "Bull-block #3 alignment out of spec.", severity: "Major", responsible: "Niehoff Endex", action: "Re-shim & re-survey", status: "Open" },
];

function qResultPill(r: QResult) {
  const map: Record<QResult, string> = {
    Pass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    Fail: "bg-red-100 text-red-800 border-red-200",
    "Pass with Obs": "bg-amber-100 text-amber-900 border-amber-200",
    Pending: "bg-muted text-muted-foreground border-border",
  };
  return map[r];
}

// ── Module C — Vendor KPI ────────────────────────────────────────────────────
interface KPI {
  id: string;
  category: string;
  weight: number;
  score: number;
  prev: number;
  notes: string;
}

const KPI_INIT: KPI[] = [
  { id: "k1", category: "Delivery", weight: 25, score: 3, prev: 4, notes: "12-day slip on Schuler shipment." },
  { id: "k2", category: "Quality", weight: 25, score: 4, prev: 4, notes: "1 Major NCR open; corrective tracking healthy." },
  { id: "k3", category: "Technical", weight: 15, score: 4, prev: 4, notes: "FAT methodology aligned to spec." },
  { id: "k4", category: "Documentation", weight: 10, score: 3, prev: 3, notes: "As-built drawings delayed by 1 cycle." },
  { id: "k5", category: "Responsiveness", weight: 15, score: 4, prev: 3, notes: "OEM engineer mobilised within 48 h on NCR-005." },
  { id: "k6", category: "Safety (HSE)", weight: 10, score: 5, prev: 5, notes: "Zero lost-time incident; SWP compliance 100%." },
];

const KPI_HISTORY = [
  { period: "Jan", score: 82 },
  { period: "Feb", score: 80 },
  { period: "Mar", score: 78 },
  { period: "Apr", score: 70 },
  { period: "May", score: 72 },
  { period: "Jun", score: 74 },
];

const ESCALATIONS = [
  { date: "2026-04-25", trigger: "Delivery slip on Schuler line", raisedBy: "S. Kapoor", status: "Resolved", resolution: "Compensation clause invoked; 0.5% of contract credited." },
  { date: "2026-05-31", trigger: "Major NCR on bull-block alignment", raisedBy: "M. Joshi", status: "In Progress", resolution: "OEM service engineer on-site; re-inspection 06-Jun." },
];

// ── Page ─────────────────────────────────────────────────────────────────────
function Page() {
  const [milestones] = useState(MILESTONES_INIT);
  const [checks, setChecks] = useState(CHECKS_INIT);
  const [ncrs, setNcrs] = useState(NCR_INIT);
  const [kpis, setKpis] = useState(KPI_INIT);
  const [updateOpen, setUpdateOpen] = useState(false);

  // Header stat strip
  const overallPct = Math.round(milestones.reduce((s, m) => s + m.percent, 0) / milestones.length);
  const budgetPct = Math.round((BUDGET.consumed / BUDGET.approved) * 100);
  const daysToCompletion = Math.ceil((new Date(SCHEDULE.revisedEnd).getTime() - Date.now()) / 86_400_000);
  const openNCRs = ncrs.filter((n) => n.status === "Open").length;

  return (
    <PageShell
      title="Stage 5 — Project Execution"
      description={`${PROJECT.name}  ·  ${PROJECT.id}`}
      headerExtra={
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="border-indigo-300 bg-indigo-100 text-indigo-900 hover:bg-indigo-100">Stage 5 — Project Execution</Badge>
          <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-900">Gate 4 Passed · Gate 5 Pending</Badge>
        </div>
      }
    >
      {/* Execution summary strip */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatChip label="Overall % Complete" value={`${overallPct}%`} tone={overallPct >= 75 ? "good" : overallPct >= 40 ? "warn" : "bad"} />
        <StatChip label="Budget Consumed" value={`${budgetPct}%`} tone={budgetPct < 75 ? "good" : budgetPct < 90 ? "warn" : "bad"} />
        <StatChip label="Days to Planned Completion" value={`${daysToCompletion}`} sub={SCHEDULE.revisedEnd} tone={daysToCompletion > 30 ? "good" : daysToCompletion > 10 ? "warn" : "bad"} />
        <StatChip label="Open NCRs" value={`${openNCRs}`} tone={openNCRs === 0 ? "good" : openNCRs < 3 ? "warn" : "bad"} />
      </div>

      <Tabs defaultValue="plan" className="mt-6">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="plan">Project Plan</TabsTrigger>
          <TabsTrigger value="quality">Quality Management</TabsTrigger>
          <TabsTrigger value="kpi">Vendor KPIs</TabsTrigger>
          <TabsTrigger value="design">Design Management</TabsTrigger>
          <TabsTrigger value="bills">Bill Certification</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        {/* TAB 1 — PLAN */}
        <TabsContent value="plan" className="space-y-6">
          <MilestoneTracker milestones={milestones} />

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-base">Schedule Summary</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <Row k="Original end date" v={SCHEDULE.originalEnd} />
                <Row k="Revised end date" v={SCHEDULE.revisedEnd} />
                <Row k="Variance" v={<span className="font-medium text-red-600">+{SCHEDULE.varianceDays} days</span>} />
                <Row k="Reason for delay" v={<span className="text-muted-foreground">{SCHEDULE.reason}</span>} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base">Budget Summary</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <Row k="Approved budget" v={formatINR(BUDGET.approved)} />
                <Row k="Consumed to date" v={formatINR(BUDGET.consumed)} />
                <Row k="Remaining" v={formatINR(BUDGET.approved - BUDGET.consumed)} />
                <Row k="Variance" v={<span className={cn("font-medium", budgetPct > 90 ? "text-red-600" : budgetPct > 75 ? "text-amber-700" : "text-emerald-700")}>{budgetPct}% of approved</span>} />
                <div className="pt-1">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-full transition-all",
                        budgetPct > 90 ? "bg-red-500" : budgetPct > 75 ? "bg-amber-500" : "bg-emerald-500",
                      )}
                      style={{ width: `${Math.min(budgetPct, 100)}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {budgetPct > 100 ? (
            <Alert variant="destructive">
              <ShieldAlert className="h-4 w-4" />
              <AlertTitle>Budget exceeded — Revised Capex Approval Required</AlertTitle>
              <AlertDescription>Consumption is {budgetPct}% of approved. Revised CapEx workflow will be triggered for CFO sign-off.</AlertDescription>
            </Alert>
          ) : budgetPct > 90 ? (
            <Alert className="border-amber-300 bg-amber-50 text-amber-900">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Budget overrun warning</AlertTitle>
              <AlertDescription>Consumption has crossed 90% of approved CapEx. Tighten variation orders and review remaining work-fronts.</AlertDescription>
            </Alert>
          ) : null}

          <Card>
            <CardHeader
              className="cursor-pointer flex-row items-center justify-between"
              onClick={() => setUpdateOpen((v) => !v)}
            >
              <CardTitle className="text-base">Submit Progress Update</CardTitle>
              {updateOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </CardHeader>
            {updateOpen ? (
              <CardContent className="grid gap-3 md:grid-cols-2">
                <div className="space-y-1">
                  <Label>Budget consumed this cycle (₹)</Label>
                  <Input type="number" placeholder="e.g. 4,250,000" />
                </div>
                <div className="space-y-1">
                  <Label>Updated overall % complete</Label>
                  <Input type="number" min={0} max={100} defaultValue={overallPct} />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <Label>Progress notes</Label>
                  <Textarea placeholder="Site activities, safety highlights, blockers…" rows={3} />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <Label>Site photos / reports</Label>
                  <div className="rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground">
                    <FileUp className="mx-auto mb-1 h-5 w-5" />
                    Drag & drop or click to upload (PDF, JPG, PNG)
                  </div>
                </div>
                <div className="md:col-span-2">
                  <Button>Save Update</Button>
                </div>
              </CardContent>
            ) : null}
          </Card>
        </TabsContent>

        {/* TAB 2 — QUALITY */}
        <TabsContent value="quality" className="space-y-6">
          <QualityModule checks={checks} setChecks={setChecks} ncrs={ncrs} setNcrs={setNcrs} />
        </TabsContent>

        {/* TAB 3 — VENDOR KPI */}
        <TabsContent value="kpi" className="space-y-6">
          <VendorKpiModule kpis={kpis} setKpis={setKpis} />
        </TabsContent>

        {/* TAB 4-6 — Placeholders */}
        <TabsContent value="design"><Placeholder title="Design Management" /></TabsContent>
        <TabsContent value="bills"><Placeholder title="Bill Certification" /></TabsContent>
        <TabsContent value="compliance"><Placeholder title="Compliance" /></TabsContent>
      </Tabs>
    </PageShell>
  );
}

// ── Small UI helpers ─────────────────────────────────────────────────────────
function StatChip({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone: "good" | "warn" | "bad" }) {
  const toneCls = tone === "good" ? "border-emerald-200 bg-emerald-50" : tone === "warn" ? "border-amber-200 bg-amber-50" : "border-red-200 bg-red-50";
  const valTone = tone === "good" ? "text-emerald-800" : tone === "warn" ? "text-amber-900" : "text-red-800";
  return (
    <div className={cn("rounded-lg border px-3 py-2.5", toneCls)}>
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className={cn("text-xl font-semibold leading-tight", valTone)}>{value}</div>
      {sub ? <div className="text-[11px] text-muted-foreground">{sub}</div> : null}
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/50 py-1.5 last:border-0">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-right">{v}</span>
    </div>
  );
}

function Placeholder({ title }: { title: string }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
        <Badge variant="outline">Part B</Badge>
        <h3 className="text-lg font-medium">{title}</h3>
        <p className="max-w-md text-sm text-muted-foreground">This module is part of Stage 5 — Part B and will be built in the next iteration.</p>
      </CardContent>
    </Card>
  );
}

// ── Milestone tracker (Module A) ─────────────────────────────────────────────
function MilestoneTracker({ milestones }: { milestones: Milestone[] }) {
  // build timeline range
  const dates = milestones.flatMap((m) => [new Date(m.planned).getTime(), m.actual ? new Date(m.actual).getTime() : new Date(m.planned).getTime()]);
  const min = Math.min(...dates);
  const max = Math.max(...dates);
  const today = Date.now();
  const todayPct = Math.min(100, Math.max(0, ((today - min) / (max - min)) * 100));

  return (
    <Card>
      <CardHeader className="pb-3"><CardTitle className="text-base">Project Timeline</CardTitle></CardHeader>
      <CardContent className="space-y-1">
        <div className="grid grid-cols-12 border-b pb-2 text-[11px] uppercase tracking-wide text-muted-foreground">
          <div className="col-span-3">Milestone</div>
          <div className="col-span-1">Planned</div>
          <div className="col-span-1">Actual</div>
          <div className="col-span-1">Status</div>
          <div className="col-span-1 text-right">%</div>
          <div className="col-span-1">Owner</div>
          <div className="col-span-4 pl-3">Timeline</div>
        </div>

        {milestones.map((m) => {
          const planT = new Date(m.planned).getTime();
          const actT = m.actual ? new Date(m.actual).getTime() : planT;
          const planPct = ((planT - min) / (max - min)) * 100;
          const actPct = ((actT - min) / (max - min)) * 100;
          const isDelayed = m.status === "Delayed";
          return (
            <div
              key={m.id}
              className={cn(
                "grid grid-cols-12 items-center gap-y-1 border-b border-border/40 py-2 text-sm",
                isDelayed && "bg-red-50/60",
              )}
            >
              <div className="col-span-3 font-medium">{m.name}</div>
              <div className="col-span-1 text-xs text-muted-foreground">{m.planned}</div>
              <div className="col-span-1 text-xs text-muted-foreground">{m.actual ?? "—"}</div>
              <div className="col-span-1"><span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", msStatusPill(m.status))}>{m.status}</span></div>
              <div className="col-span-1 text-right tabular-nums">{m.percent}%</div>
              <div className="col-span-1 text-xs text-muted-foreground">{m.owner}</div>
              <div className="col-span-4 pl-3">
                <div className="relative h-2 rounded-full bg-muted">
                  {/* today line */}
                  <div className="absolute -top-1 bottom-[-4px] w-px bg-foreground/60" style={{ left: `${todayPct}%` }} />
                  {/* planned marker */}
                  <div
                    className="absolute -top-0.5 h-3 w-0.5 bg-foreground/40"
                    title={`Planned ${m.planned}`}
                    style={{ left: `${planPct}%` }}
                  />
                  {/* actual / progress bar */}
                  <div
                    className={cn(
                      "absolute left-0 top-0 h-2 rounded-full",
                      isDelayed ? "bg-red-500" : m.status === "Completed" ? "bg-emerald-500" : "bg-indigo-500",
                    )}
                    style={{ width: `${(actPct * m.percent) / 100}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
        <div className="pt-2 text-[11px] text-muted-foreground">
          <span className="mr-3 inline-flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-sm bg-foreground/60" /> Today</span>
          <span className="mr-3 inline-flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-sm bg-emerald-500" /> Completed</span>
          <span className="mr-3 inline-flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-sm bg-indigo-500" /> In progress</span>
          <span className="inline-flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-sm bg-red-500" /> Delayed</span>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Quality module (Module B) ────────────────────────────────────────────────
function QualityModule({
  checks,
  setChecks,
  ncrs,
  setNcrs,
}: {
  checks: Checkpoint[];
  setChecks: React.Dispatch<React.SetStateAction<Checkpoint[]>>;
  ncrs: NCR[];
  setNcrs: React.Dispatch<React.SetStateAction<NCR[]>>;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Checkpoint>({
    id: "",
    name: "",
    milestone: "M3",
    date: new Date().toISOString().slice(0, 10),
    inspector: "",
    result: "Pending",
    reinspection: "N/A",
  });

  const counts = useMemo(() => ({
    total: checks.length,
    pass: checks.filter((c) => c.result === "Pass").length,
    fail: checks.filter((c) => c.result === "Fail").length,
    obs: checks.filter((c) => c.result === "Pass with Obs").length,
    pending: checks.filter((c) => c.result === "Pending").length,
  }), [checks]);

  function addCheckpoint() {
    if (!draft.name || !draft.inspector) return;
    const id = `Q-${String(checks.length + 1).padStart(2, "0")}`;
    let ncrId: string | undefined;
    if (draft.result === "Fail" || draft.result === "Pass with Obs") {
      ncrId = `NCR-${String(ncrs.length + 1).padStart(3, "0")}`;
      setNcrs((prev) => [
        ...prev,
        {
          id: ncrId!,
          checkpoint: id,
          description: draft.observation ?? "",
          severity: draft.result === "Fail" ? "Major" : "Minor",
          responsible: draft.inspector,
          action: draft.corrective ?? "",
          status: "Open",
        },
      ]);
    }
    setChecks((prev) => [...prev, { ...draft, id, ncrId }]);
    setOpen(false);
    setDraft({ id: "", name: "", milestone: "M3", date: new Date().toISOString().slice(0, 10), inspector: "", result: "Pending", reinspection: "N/A" });
  }

  function closeNCR(id: string) {
    setNcrs((prev) => prev.map((n) => n.id === id ? { ...n, status: "Closed", closedOn: new Date().toISOString().slice(0, 10) } : n));
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <StatChip label="Total" value={`${counts.total}`} tone="good" />
        <StatChip label="Passed" value={`${counts.pass}`} tone="good" />
        <StatChip label="Failed" value={`${counts.fail}`} tone={counts.fail > 0 ? "bad" : "good"} />
        <StatChip label="Pass with Obs" value={`${counts.obs}`} tone={counts.obs > 0 ? "warn" : "good"} />
        <StatChip label="Pending" value={`${counts.pending}`} tone={counts.pending > 0 ? "warn" : "good"} />
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Quality Checkpoints</CardTitle>
          <Button size="sm" onClick={() => setOpen(true)}><Plus className="mr-1 h-4 w-4" />Add Checkpoint</Button>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="border-b bg-muted/40 text-[11px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-left">Checkpoint</th>
                <th className="px-3 py-2 text-left">Milestone</th>
                <th className="px-3 py-2 text-left">Date</th>
                <th className="px-3 py-2 text-left">Inspected By</th>
                <th className="px-3 py-2 text-left">Result</th>
                <th className="px-3 py-2 text-left">NCR</th>
                <th className="px-3 py-2 text-left">Re-inspection</th>
              </tr>
            </thead>
            <tbody>
              {checks.map((c) => (
                <tr key={c.id} className="border-b border-border/40 last:border-0">
                  <td className="px-3 py-2"><div className="font-medium">{c.name}</div><div className="text-xs text-muted-foreground">{c.id}</div></td>
                  <td className="px-3 py-2 text-muted-foreground">{c.milestone}</td>
                  <td className="px-3 py-2 text-muted-foreground">{c.date}</td>
                  <td className="px-3 py-2">{c.inspector}</td>
                  <td className="px-3 py-2"><span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", qResultPill(c.result))}>{c.result}</span></td>
                  <td className="px-3 py-2 text-xs">{c.ncrId ?? "—"}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{c.reinspection ?? "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">NCR Register</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="border-b bg-muted/40 text-[11px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-left">NCR ID</th>
                <th className="px-3 py-2 text-left">Checkpoint</th>
                <th className="px-3 py-2 text-left">Description</th>
                <th className="px-3 py-2 text-left">Severity</th>
                <th className="px-3 py-2 text-left">Responsible</th>
                <th className="px-3 py-2 text-left">Corrective Action</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">Closed</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {ncrs.map((n) => (
                <tr key={n.id} className={cn("border-b border-border/40 last:border-0", n.status === "Open" && "bg-red-50/40")}>
                  <td className="px-3 py-2 font-medium">{n.id}</td>
                  <td className="px-3 py-2 text-muted-foreground">{n.checkpoint}</td>
                  <td className="px-3 py-2 text-xs">{n.description}</td>
                  <td className="px-3 py-2"><Badge variant="outline" className={cn(n.severity === "Critical" && "border-red-300 bg-red-50 text-red-800", n.severity === "Major" && "border-orange-300 bg-orange-50 text-orange-800", n.severity === "Minor" && "border-amber-300 bg-amber-50 text-amber-900")}>{n.severity}</Badge></td>
                  <td className="px-3 py-2 text-xs">{n.responsible}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{n.action}</td>
                  <td className="px-3 py-2">{n.status === "Open" ? <Badge variant="destructive">Open</Badge> : <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">Closed</Badge>}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{n.closedOn ?? "—"}</td>
                  <td className="px-3 py-2 text-right">{n.status === "Open" ? <Button size="sm" variant="outline" onClick={() => closeNCR(n.id)}><CheckCircle2 className="mr-1 h-3.5 w-3.5" />Close</Button> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full sm:max-w-xl">
          <SheetHeader><SheetTitle>Add Quality Checkpoint</SheetTitle></SheetHeader>
          <div className="mt-4 space-y-3 text-sm">
            <div className="space-y-1">
              <Label>Checkpoint name</Label>
              <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Linked milestone</Label>
                <Select value={draft.milestone} onValueChange={(v) => setDraft({ ...draft, milestone: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {MILESTONES_INIT.map((m) => <SelectItem key={m.id} value={m.id}>{m.id} — {m.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Inspection date</Label>
                <Input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Inspected by</Label>
                <Input value={draft.inspector} onChange={(e) => setDraft({ ...draft, inspector: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Result</Label>
                <Select value={draft.result} onValueChange={(v) => setDraft({ ...draft, result: v as QResult })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pass">Pass</SelectItem>
                    <SelectItem value="Pass with Obs">Pass with Obs</SelectItem>
                    <SelectItem value="Fail">Fail</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {(draft.result === "Fail" || draft.result === "Pass with Obs") ? (
              <div className="space-y-3 rounded-md border border-amber-200 bg-amber-50/60 p-3">
                <div className="flex items-center gap-2 text-xs font-medium text-amber-900"><AlertTriangle className="h-4 w-4" /> NCR will be auto-raised</div>
                <div className="space-y-1">
                  <Label>Observation</Label>
                  <Textarea rows={2} value={draft.observation ?? ""} onChange={(e) => setDraft({ ...draft, observation: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>Corrective action</Label>
                  <Textarea rows={2} value={draft.corrective ?? ""} onChange={(e) => setDraft({ ...draft, corrective: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>Re-inspection date</Label>
                  <Input type="date" />
                </div>
              </div>
            ) : null}
          </div>
          <SheetFooter className="mt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={addCheckpoint}>Save Checkpoint</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}

// ── Vendor KPI module (Module C) ─────────────────────────────────────────────
function VendorKpiModule({ kpis, setKpis }: { kpis: KPI[]; setKpis: React.Dispatch<React.SetStateAction<KPI[]>> }) {
  const overall = useMemo(() => {
    // weighted normalised to 100 (score 1-5 → /5 * weight)
    return Math.round(kpis.reduce((s, k) => s + (k.score / 5) * k.weight, 0));
  }, [kpis]);

  const band = overall >= 80 ? { label: "Excellent", tone: "text-emerald-700" } :
               overall >= 60 ? { label: "Good", tone: "text-sky-700" } :
               overall >= 40 ? { label: "At Risk", tone: "text-amber-800" } :
                               { label: "Critical", tone: "text-red-700" };

  function setScore(id: string, score: number) {
    setKpis((prev) => prev.map((k) => k.id === id ? { ...k, score: Math.max(1, Math.min(5, score)) } : k));
  }

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2"><CardTitle className="text-base">Vendor Performance Score</CardTitle></CardHeader>
          <CardContent className="flex flex-col items-center gap-2 py-4">
            <Gauge value={overall} />
            <div className={cn("text-sm font-medium", band.tone)}>{band.label}</div>
            <div className="text-xs text-muted-foreground">Primary vendor: Schuler India / Niehoff Endex</div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-2"><CardTitle className="text-base">KPI Trend</CardTitle></CardHeader>
          <CardContent className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={KPI_HISTORY} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                <XAxis dataKey="period" tickLine={false} axisLine={false} className="text-xs" />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} width={30} className="text-xs" />
                <RTooltip />
                <Line type="monotone" dataKey="score" stroke="hsl(24 70% 45%)" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {overall < 60 ? (
        <Alert className="border-amber-300 bg-amber-50 text-amber-900">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Vendor performance below threshold</AlertTitle>
          <AlertDescription>Score has dropped below 60. Auto-escalation to Procurement Lead has been triggered.</AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">KPI Breakdown</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[800px] text-sm">
            <thead className="border-b bg-muted/40 text-[11px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-left">Category</th>
                <th className="px-3 py-2 text-right">Weight</th>
                <th className="px-3 py-2 text-left">Score (1–5)</th>
                <th className="px-3 py-2 text-right">Weighted</th>
                <th className="px-3 py-2 text-left">Trend</th>
                <th className="px-3 py-2 text-left">Notes</th>
              </tr>
            </thead>
            <tbody>
              {kpis.map((k) => {
                const weighted = ((k.score / 5) * k.weight).toFixed(1);
                const delta = k.score - k.prev;
                return (
                  <tr key={k.id} className="border-b border-border/40 last:border-0">
                    <td className="px-3 py-2 font-medium">{k.category}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{k.weight}%</td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-1">
                        <Button size="icon" variant="outline" className="h-6 w-6" onClick={() => setScore(k.id, k.score - 1)}><Minus className="h-3 w-3" /></Button>
                        <span className="w-6 text-center tabular-nums">{k.score}</span>
                        <Button size="icon" variant="outline" className="h-6 w-6" onClick={() => setScore(k.id, k.score + 1)}><Plus className="h-3 w-3" /></Button>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{weighted}</td>
                    <td className="px-3 py-2">
                      {delta > 0 ? <span className="inline-flex items-center gap-1 text-emerald-700"><ArrowUpRight className="h-3.5 w-3.5" />+{delta}</span> :
                       delta < 0 ? <span className="inline-flex items-center gap-1 text-red-700"><ArrowDownRight className="h-3.5 w-3.5" />{delta}</span> :
                       <span className="inline-flex items-center gap-1 text-muted-foreground"><Minus className="h-3.5 w-3.5" />0</span>}
                    </td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{k.notes}</td>
                  </tr>
                );
              })}
              <tr className="bg-muted/30 font-medium">
                <td className="px-3 py-2">Overall</td>
                <td className="px-3 py-2 text-right">{kpis.reduce((s, k) => s + k.weight, 0)}%</td>
                <td className="px-3 py-2" />
                <td className="px-3 py-2 text-right tabular-nums">{overall}</td>
                <td colSpan={2} />
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Escalation Log</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {ESCALATIONS.map((e, i) => (
            <div key={i} className="flex items-start gap-3 rounded-md border p-3 text-sm">
              <div className={cn("mt-0.5 rounded-full p-1.5", e.status === "Resolved" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800")}>
                {e.status === "Resolved" ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{e.trigger}</span>
                  <span className="text-xs text-muted-foreground">{e.date}</span>
                </div>
                <div className="text-xs text-muted-foreground">Raised by {e.raisedBy} · Status: <span className={cn("font-medium", e.status === "Resolved" ? "text-emerald-700" : "text-amber-800")}>{e.status}</span></div>
                <div className="mt-1 text-xs">{e.resolution}</div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}

function Gauge({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value));
  const R = 70;
  const C = 2 * Math.PI * R;
  const offset = C - (v / 100) * C;
  const color = v >= 80 ? "hsl(160 70% 40%)" : v >= 60 ? "hsl(200 75% 45%)" : v >= 40 ? "hsl(38 90% 50%)" : "hsl(0 75% 50%)";
  return (
    <div className="relative h-44 w-44">
      <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
        <circle cx="90" cy="90" r={R} fill="none" stroke="hsl(var(--muted))" strokeWidth="14" />
        <circle cx="90" cy="90" r={R} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={offset} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-semibold tabular-nums" style={{ color }}>{v}</span>
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
}

// silence unused
void XCircle;
