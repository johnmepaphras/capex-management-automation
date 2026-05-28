import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Filter,
  Plus,
  ShieldCheck,
  XCircle,
  Pencil,
  Eye,
} from "lucide-react";
import { PageShell } from "@/components/shell/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Sheet,
  SheetContent,
  SheetDescription,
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

export const Route = createFileRoute("/_authenticated/value-chain/risk-management")({
  component: Page,
});

// ── Risk model ────────────────────────────────────────────────────────────────
type Score = 1 | 2 | 3 | 4 | 5;
type Tier = "Extreme" | "High" | "Medium" | "Low";

interface Risk {
  id: string;
  title: string;
  description: string;
  category: string;
  type: "Project" | "Business";
  likelihood: Score;
  impact: Score;
  owner: string;
  mitigation: string;
  resLikelihood: Score;
  resImpact: Score;
  status: "Open" | "Mitigating" | "Mitigated" | "Closed";
  reviewDate: string;
}

const CATEGORIES = ["Schedule", "Statutory", "Financial", "Site", "Operational", "Technical", "HSE"];
const LIKELIHOOD_LABELS: Record<Score, string> = {
  1: "Rare — <10%",
  2: "Unlikely — 10–30%",
  3: "Possible — 30–60%",
  4: "Likely — 60–80%",
  5: "Almost Certain — >80%",
};
const IMPACT_LABELS: Record<Score, string> = {
  1: "Insignificant",
  2: "Minor",
  3: "Moderate",
  4: "Major",
  5: "Severe",
};

function tierFor(l: Score, i: Score): Tier {
  const s = l * i;
  if (s >= 16) return "Extreme";
  if (s >= 10) return "High";
  if (s >= 5) return "Medium";
  return "Low";
}

function tierClasses(t: Tier) {
  switch (t) {
    case "Extreme":
      return "bg-destructive text-destructive-foreground border-destructive";
    case "High":
      return "bg-orange-500 text-white border-orange-500";
    case "Medium":
      return "bg-amber-400 text-amber-950 border-amber-400";
    case "Low":
      return "bg-emerald-500 text-white border-emerald-500";
  }
}

function tierSoft(t: Tier) {
  switch (t) {
    case "Extreme":
      return "bg-destructive/15 text-destructive border-destructive/30";
    case "High":
      return "bg-orange-500/15 text-orange-700 border-orange-500/30";
    case "Medium":
      return "bg-amber-400/20 text-amber-700 border-amber-400/40";
    case "Low":
      return "bg-emerald-500/15 text-emerald-700 border-emerald-500/30";
  }
}

const INITIAL_RISKS: Risk[] = [
  { id: "R-01", title: "Schuler India delivery slip (sea-freight congestion)", description: "Equipment ETD Hamburg → Mundra exposed to Red Sea reroute.", category: "Schedule", type: "Project", likelihood: 4, impact: 5, owner: "V. Shah", mitigation: "Air-sea split for critical sub-assemblies; weekly OEM call.", resLikelihood: 2, resImpact: 4, status: "Mitigating", reviewDate: "2026-06-15" },
  { id: "R-02", title: "11 kV DISCOM tie-in clearance", category: "Statutory", description: "GUVNL approval needed before substation energisation.", type: "Project", likelihood: 3, impact: 5, owner: "A. Deshmukh", mitigation: "Pre-filed application + escalation matrix to GUVNL CE.", resLikelihood: 2, resImpact: 4, status: "Open", reviewDate: "2026-06-30" },
  { id: "R-03", title: "INR-EUR exposure on residual 35% milestone", category: "Financial", description: "€1.2M payment due Q3 FY26-27.", type: "Project", likelihood: 4, impact: 3, owner: "Treasury", mitigation: "Forward cover booked for €1.2M @ 91.30.", resLikelihood: 1, resImpact: 2, status: "Mitigated", reviewDate: "2026-07-10" },
  { id: "R-04", title: "Bay-7 civil readiness vs commissioning date", category: "Site", description: "Anchor-bolt pour clashes with monsoon window.", type: "Project", likelihood: 3, impact: 4, owner: "R. Kulkarni", mitigation: "Daily LPS huddle; parallel anchor-bolt pour.", resLikelihood: 2, resImpact: 3, status: "Mitigating", reviewDate: "2026-06-20" },
  { id: "R-05", title: "Operator skill gap on robotic coiling head", category: "Operational", description: "Only 2 operators trained on Schuler PLC.", type: "Project", likelihood: 3, impact: 3, owner: "Plant HR", mitigation: "12-week OEM-led training cohort + train-the-trainer.", resLikelihood: 2, resImpact: 2, status: "Open", reviewDate: "2026-08-01" },
  { id: "R-06", title: "Spares & consumables stock-out (first 90 days)", category: "Operational", description: "Critical PLC cards lead-time 14 weeks.", type: "Project", likelihood: 2, impact: 3, owner: "Stores", mitigation: "OEM consignment stock at Halol bonded warehouse.", resLikelihood: 1, resImpact: 2, status: "Mitigated", reviewDate: "2026-09-15" },
];

// ── Business risks ───────────────────────────────────────────────────────────
interface BizRisk {
  id: string;
  category: string;
  description: string;
  probability: "Low" | "Medium" | "High";
  exposure: number;
  response: string;
  contingency: string;
}

const INITIAL_BIZ: BizRisk[] = [
  { id: "B-01", category: "Market", description: "EV cable demand softening in H2 FY27", probability: "Medium", exposure: 180000000, response: "Diversify to data-centre cable mix", contingency: "Throttle line to 70% utilisation" },
  { id: "B-02", category: "Regulatory", description: "BIS IS 7098-3 revision tightens insulation tests", probability: "High", exposure: 65000000, response: "Pre-empt design with OEM", contingency: "Rework jacket extruder spec" },
  { id: "B-03", category: "Competitive", description: "Havells expanding Alwar EHV capacity", probability: "Medium", exposure: 240000000, response: "Lock 3-yr supply MoUs with Tier-1 OEMs", contingency: "Price defence below ₹/m landed" },
  { id: "B-04", category: "Commodity", description: "Copper spot above $9,600/MT for >2 quarters", probability: "Medium", exposure: 320000000, response: "LME hedge on 60% volume", contingency: "Pass-through clause in customer LoIs" },
];

// ── Page ─────────────────────────────────────────────────────────────────────
function Page() {
  return (
    <PageShell
      title="Risk Management"
      description="Project & business risk register, scenario stress-testing and Gate 3 readiness for project PCB-2026-047 — Wire Drawing Machine Upgrade, Halol."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-600">
            Stage 3 — Risk Management
          </Badge>
          <Badge
            variant="outline"
            className="border-amber-400 text-amber-700 bg-amber-500/10"
          >
            Gate 2 Passed · Gate 3 Pending
          </Badge>
        </div>
      }
    >
      <Tabs defaultValue="register" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 md:w-auto md:inline-flex">
          <TabsTrigger value="register">Project Risk Register</TabsTrigger>
          <TabsTrigger value="business">Business Risk Log</TabsTrigger>
          <TabsTrigger value="scenarios">Impact Scenario Modelling</TabsTrigger>
        </TabsList>

        <TabsContent value="register" className="space-y-4">
          <RegisterTab />
        </TabsContent>
        <TabsContent value="business" className="space-y-4">
          <BusinessTab />
        </TabsContent>
        <TabsContent value="scenarios" className="space-y-4">
          <ScenariosTab />
        </TabsContent>
      </Tabs>

      <GateSignoff />
    </PageShell>
  );
}

// ── Tab 1 — Project Risk Register ────────────────────────────────────────────
function RegisterTab() {
  const [risks, setRisks] = useState<Risk[]>(INITIAL_RISKS);
  const [catFilter, setCatFilter] = useState<string>("all");
  const [sevFilter, setSevFilter] = useState<string>("all");
  const [editing, setEditing] = useState<Risk | null>(null);
  const [open, setOpen] = useState(false);

  const filtered = risks.filter((r) => {
    if (catFilter !== "all" && r.category !== catFilter) return false;
    if (sevFilter !== "all" && tierFor(r.likelihood, r.impact) !== sevFilter) return false;
    return true;
  });

  const counts = useMemo(() => {
    const c: Record<Tier, number> = { Extreme: 0, High: 0, Medium: 0, Low: 0 };
    risks.forEach((r) => c[tierFor(r.likelihood, r.impact)]++);
    return c;
  }, [risks]);

  const openNew = () => {
    setEditing(null);
    setOpen(true);
  };
  const openEdit = (r: Risk) => {
    setEditing(r);
    setOpen(true);
  };
  const onSave = (r: Risk) => {
    setRisks((prev) => {
      const ix = prev.findIndex((p) => p.id === r.id);
      if (ix === -1) return [...prev, r];
      const next = [...prev];
      next[ix] = r;
      return next;
    });
    setOpen(false);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={openNew}>
          <Plus className="mr-1.5 h-4 w-4" /> Add Risk
        </Button>
        <Select value={catFilter} onValueChange={setCatFilter}>
          <SelectTrigger className="h-9 w-[180px]">
            <Filter className="mr-1.5 h-3.5 w-3.5" />
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sevFilter} onValueChange={setSevFilter}>
          <SelectTrigger className="h-9 w-[160px]">
            <SelectValue placeholder="Severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All severities</SelectItem>
            <SelectItem value="Extreme">Extreme</SelectItem>
            <SelectItem value="High">High</SelectItem>
            <SelectItem value="Medium">Medium</SelectItem>
            <SelectItem value="Low">Low</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" variant="outline" className="ml-auto">
          <Download className="mr-1.5 h-4 w-4" /> Export
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Risk Heat Map (5 × 5)</CardTitle>
        </CardHeader>
        <CardContent>
          <HeatMap risks={filtered} />
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
            {(["Extreme", "High", "Medium", "Low"] as Tier[]).map((t) => (
              <span key={t} className="inline-flex items-center gap-1.5">
                <span className={cn("h-3 w-3 rounded-sm border", tierClasses(t))} />
                <span className="font-medium">{t}</span>
                <span className="text-muted-foreground">({counts[t]})</span>
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Risk Register</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Title</th>
                <th className="py-2 pr-3">Category</th>
                <th className="py-2 pr-3">L</th>
                <th className="py-2 pr-3">I</th>
                <th className="py-2 pr-3">Score</th>
                <th className="py-2 pr-3">Owner</th>
                <th className="py-2 pr-3">Mitigation</th>
                <th className="py-2 pr-3">Residual</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const t = tierFor(r.likelihood, r.impact);
                const rt = tierFor(r.resLikelihood, r.resImpact);
                return (
                  <tr key={r.id} className="border-b last:border-b-0 align-top">
                    <td className="py-3 pr-3 font-mono text-xs">{r.id}</td>
                    <td className="py-3 pr-3 max-w-[260px]">
                      <p className="font-medium">{r.title}</p>
                      <p className="text-[11px] text-muted-foreground">{r.description}</p>
                    </td>
                    <td className="py-3 pr-3 text-xs text-muted-foreground">{r.category}</td>
                    <td className="py-3 pr-3 font-mono text-xs">{r.likelihood}</td>
                    <td className="py-3 pr-3 font-mono text-xs">{r.impact}</td>
                    <td className="py-3 pr-3">
                      <Badge className={cn("text-[10px] border", tierClasses(t))}>{t}</Badge>
                    </td>
                    <td className="py-3 pr-3 text-xs">{r.owner}</td>
                    <td className="py-3 pr-3 max-w-[220px] text-[11px] text-muted-foreground">
                      {r.mitigation}
                    </td>
                    <td className="py-3 pr-3">
                      <Badge variant="outline" className={cn("text-[10px]", tierSoft(rt))}>
                        {rt}
                      </Badge>
                    </td>
                    <td className="py-3 pr-3">
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px]",
                          r.status === "Mitigated" || r.status === "Closed"
                            ? "border-emerald-500/40 text-emerald-700"
                            : r.status === "Mitigating"
                              ? "border-accent/40 text-accent"
                              : "border-amber-400 text-amber-700",
                        )}
                      >
                        {r.status}
                      </Badge>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7"
                          onClick={() => openEdit(r)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7"
                          onClick={() => openEdit(r)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <RiskSheet
        open={open}
        onOpenChange={setOpen}
        risk={editing}
        onSave={onSave}
        nextId={`R-${String(risks.length + 1).padStart(2, "0")}`}
      />
    </>
  );
}

// ── Heat Map ─────────────────────────────────────────────────────────────────
function HeatMap({ risks }: { risks: Risk[] }) {
  // Rows = likelihood 5→1 (top → bottom). Cols = impact 1→5 (left → right).
  const likelihoods: Score[] = [5, 4, 3, 2, 1];
  const impacts: Score[] = [1, 2, 3, 4, 5];
  const impactLabels = ["Insignificant", "Minor", "Moderate", "Major", "Severe"];
  const likelihoodShort = ["Rare", "Unlikely", "Possible", "Likely", "Almost Certain"];

  return (
    <div
      className="grid gap-2"
      style={{ gridTemplateColumns: "auto auto 1fr", gridTemplateRows: "1fr auto" }}
    >
      {/* Y-axis label (vertical) */}
      <div className="flex items-center justify-center">
        <span className="-rotate-90 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Likelihood →
        </span>
      </div>

      {/* Y-axis score ticks */}
      <div className="grid grid-rows-5 gap-1.5 py-px">
        {likelihoods.map((l) => (
          <div
            key={l}
            className="flex min-h-[72px] flex-col items-end justify-center gap-0.5 pr-1 text-right"
          >
            <span className="font-mono text-[11px] font-bold text-foreground">{l}</span>
            <span className="text-[9px] uppercase tracking-wider text-muted-foreground">
              {likelihoodShort[l - 1]}
            </span>
          </div>
        ))}
      </div>

      {/* Heat-map grid (5 × 5 quadrants) */}
      <div
        className="grid gap-1.5 rounded-lg border bg-muted/30 p-1.5"
        style={{ gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gridTemplateRows: "repeat(5, minmax(72px, 1fr))" }}
      >
        {likelihoods.map((l) =>
          impacts.map((i) => {
            const tier = tierFor(l, i);
            const ids = risks.filter((r) => r.likelihood === l && r.impact === i).map((r) => r.id);
            return (
              <div
                key={`${l}-${i}`}
                className={cn(
                  "relative rounded-md border shadow-sm transition-colors",
                  tierClasses(tier),
                )}
                title={`L${l} × I${i} = ${l * i} — ${tier}`}
              >
                {/* score watermark */}
                <span className="pointer-events-none absolute right-1.5 top-1 font-mono text-[10px] font-bold opacity-50">
                  {l * i}
                </span>
                {/* positioned ID labels */}
                <div className="absolute inset-0 flex flex-wrap content-center items-center justify-center gap-1 p-1.5">
                  {ids.map((id) => (
                    <span
                      key={id}
                      className="inline-flex h-5 items-center rounded-full bg-background/95 px-2 font-mono text-[10px] font-semibold text-foreground shadow ring-1 ring-black/5"
                    >
                      {id}
                    </span>
                  ))}
                </div>
              </div>
            );
          }),
        )}
      </div>

      {/* spacer under Y-axis label & ticks */}
      <div />
      <div />

      {/* X-axis labels */}
      <div className="flex flex-col gap-1">
        <div className="grid grid-cols-5 gap-1.5">
          {impacts.map((i) => (
            <div key={i} className="flex flex-col items-center gap-0.5">
              <span className="font-mono text-[11px] font-bold text-foreground">{i}</span>
              <span className="text-[9px] uppercase tracking-wider text-muted-foreground">
                {impactLabels[i - 1]}
              </span>
            </div>
          ))}
        </div>
        <p className="text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Impact →
        </p>
      </div>
    </div>
  );
}

// ── Risk slide-over ──────────────────────────────────────────────────────────
function RiskSheet({
  open,
  onOpenChange,
  risk,
  onSave,
  nextId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  risk: Risk | null;
  onSave: (r: Risk) => void;
  nextId: string;
}) {
  const blank: Risk = {
    id: nextId,
    title: "",
    description: "",
    category: CATEGORIES[0],
    type: "Project",
    likelihood: 3,
    impact: 3,
    owner: "",
    mitigation: "",
    resLikelihood: 2,
    resImpact: 2,
    status: "Open",
    reviewDate: new Date().toISOString().slice(0, 10),
  };
  const [draft, setDraft] = useState<Risk>(risk ?? blank);

  // Reset when sheet opens with new context
  const key = `${open}-${risk?.id ?? "new"}`;
  useMemoReset(() => setDraft(risk ?? blank), [key]);

  const tier = tierFor(draft.likelihood, draft.impact);
  const resTier = tierFor(draft.resLikelihood, draft.resImpact);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>{risk ? `Edit ${risk.id}` : "Add Risk"}</SheetTitle>
          <SheetDescription>
            Risk score and residual score update live as you change Likelihood / Impact.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-1.5">
            <Label>Risk Title</Label>
            <Input
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="e.g. OEM commissioning engineer visa delay"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea
              rows={3}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select
                value={draft.category}
                onValueChange={(v) => setDraft({ ...draft, category: v })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select
                value={draft.type}
                onValueChange={(v: "Project" | "Business") => setDraft({ ...draft, type: v })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Project">Project</SelectItem>
                  <SelectItem value="Business">Business</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-md border bg-muted/30 p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Inherent Risk
              </p>
              <Badge className={cn("text-[10px] border", tierClasses(tier))}>
                {tier} · {draft.likelihood * draft.impact}
              </Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <ScoreSelect
                label="Likelihood"
                value={draft.likelihood}
                onChange={(v) => setDraft({ ...draft, likelihood: v })}
                labels={LIKELIHOOD_LABELS}
              />
              <ScoreSelect
                label="Impact"
                value={draft.impact}
                onChange={(v) => setDraft({ ...draft, impact: v })}
                labels={IMPACT_LABELS}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Risk Owner</Label>
            <Input
              value={draft.owner}
              onChange={(e) => setDraft({ ...draft, owner: e.target.value })}
              placeholder="Search user…"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Mitigation Plan</Label>
            <Textarea
              rows={3}
              value={draft.mitigation}
              onChange={(e) => setDraft({ ...draft, mitigation: e.target.value })}
            />
          </div>

          <div className="rounded-md border bg-muted/30 p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Residual Risk (post-mitigation)
              </p>
              <Badge className={cn("text-[10px] border", tierClasses(resTier))}>
                {resTier} · {draft.resLikelihood * draft.resImpact}
              </Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <ScoreSelect
                label="Residual Likelihood"
                value={draft.resLikelihood}
                onChange={(v) => setDraft({ ...draft, resLikelihood: v })}
                labels={LIKELIHOOD_LABELS}
              />
              <ScoreSelect
                label="Residual Impact"
                value={draft.resImpact}
                onChange={(v) => setDraft({ ...draft, resImpact: v })}
                labels={IMPACT_LABELS}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={draft.status}
                onValueChange={(v: Risk["status"]) => setDraft({ ...draft, status: v })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Open">Open</SelectItem>
                  <SelectItem value="Mitigating">Mitigating</SelectItem>
                  <SelectItem value="Mitigated">Mitigated</SelectItem>
                  <SelectItem value="Closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Review Date</Label>
              <Input
                type="date"
                value={draft.reviewDate}
                onChange={(e) => setDraft({ ...draft, reviewDate: e.target.value })}
              />
            </div>
          </div>
        </div>

        <SheetFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => onSave(draft)} disabled={!draft.title || !draft.owner}>
            Save Risk
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function ScoreSelect({
  label,
  value,
  onChange,
  labels,
}: {
  label: string;
  value: Score;
  onChange: (v: Score) => void;
  labels: Record<Score, string>;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Select value={String(value)} onValueChange={(v) => onChange(Number(v) as Score)}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>
          {([1, 2, 3, 4, 5] as Score[]).map((s) => (
            <SelectItem key={s} value={String(s)}>
              {s} · {labels[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

// useMemoReset: run an effect when deps change (lightweight alt to useEffect for keying)
function useMemoReset(fn: () => void, deps: unknown[]) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(fn, deps);
}

// ── Tab 2 — Business Risk Log ────────────────────────────────────────────────
function BusinessTab() {
  const [risks, setRisks] = useState<BizRisk[]>(INITIAL_BIZ);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<BizRisk>({
    id: "",
    category: "Market",
    description: "",
    probability: "Medium",
    exposure: 0,
    response: "",
    contingency: "",
  });

  const openNew = () => {
    setDraft({
      id: `B-${String(risks.length + 1).padStart(2, "0")}`,
      category: "Market",
      description: "",
      probability: "Medium",
      exposure: 0,
      response: "",
      contingency: "",
    });
    setOpen(true);
  };

  return (
    <>
      <div className="flex items-center">
        <Button size="sm" onClick={openNew}>
          <Plus className="mr-1.5 h-4 w-4" /> Add Business Risk
        </Button>
        <Button size="sm" variant="outline" className="ml-auto">
          <Download className="mr-1.5 h-4 w-4" /> Export
        </Button>
      </div>

      <Card>
        <CardContent className="overflow-x-auto pt-6">
          <table className="w-full text-sm">
            <thead className="border-b text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Category</th>
                <th className="py-2 pr-3">Description</th>
                <th className="py-2 pr-3">Probability</th>
                <th className="py-2 pr-3">Exposure</th>
                <th className="py-2 pr-3">Response Strategy</th>
                <th className="py-2 pr-3">Contingency</th>
                <th className="py-2 pr-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {risks.map((r) => (
                <tr key={r.id} className="border-b last:border-b-0 align-top">
                  <td className="py-3 pr-3 font-mono text-xs">{r.id}</td>
                  <td className="py-3 pr-3 text-xs">{r.category}</td>
                  <td className="py-3 pr-3 max-w-[260px]">{r.description}</td>
                  <td className="py-3 pr-3">
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px]",
                        r.probability === "High"
                          ? "border-destructive/40 text-destructive"
                          : r.probability === "Medium"
                            ? "border-amber-400 text-amber-700"
                            : "border-emerald-500/40 text-emerald-700",
                      )}
                    >
                      {r.probability}
                    </Badge>
                  </td>
                  <td className="py-3 pr-3 font-mono">{formatINR(r.exposure)}</td>
                  <td className="py-3 pr-3 max-w-[200px] text-[12px]">{r.response}</td>
                  <td className="py-3 pr-3 max-w-[200px] text-[12px] text-muted-foreground">
                    {r.contingency}
                  </td>
                  <td className="py-3 pr-3 text-right">
                    <Button size="icon" variant="ghost" className="h-7 w-7">
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>Add Business Risk</SheetTitle>
            <SheetDescription>Enterprise-level risks tracked alongside the project.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={draft.category} onValueChange={(v) => setDraft({ ...draft, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Market", "Regulatory", "Competitive", "Commodity", "Reputational"].map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                rows={3}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Probability</Label>
                <Select
                  value={draft.probability}
                  onValueChange={(v: BizRisk["probability"]) => setDraft({ ...draft, probability: v })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Financial Exposure (₹)</Label>
                <Input
                  type="number"
                  value={draft.exposure || ""}
                  onChange={(e) => setDraft({ ...draft, exposure: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Response Strategy</Label>
              <Textarea
                rows={2}
                value={draft.response}
                onChange={(e) => setDraft({ ...draft, response: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Contingency Plan</Label>
              <Textarea
                rows={2}
                value={draft.contingency}
                onChange={(e) => setDraft({ ...draft, contingency: e.target.value })}
              />
            </div>
          </div>
          <SheetFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                setRisks((p) => [...p, draft]);
                setOpen(false);
              }}
              disabled={!draft.description}
            >
              Save
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}

// ── Tab 3 — Scenarios ────────────────────────────────────────────────────────
interface ScenarioInputs {
  capexAdj: number; // % delta
  savingsAdj: number;
  lifeYears?: number;
  paybackExtMonths?: number;
}

const BASE = {
  capex: 985000000, // ₹98.5 Cr
  savings: 184000000, // ₹18.4 Cr/yr
  discount: 12,
  life: 15,
  paybackMonths: 64,
};

function computeScenario(s: ScenarioInputs) {
  const capex = BASE.capex * (1 + s.capexAdj / 100);
  const savings = BASE.savings * (1 + s.savingsAdj / 100);
  const life = s.lifeYears ?? BASE.life;
  const r = BASE.discount / 100;
  // NPV = -capex + savings * [1 - (1+r)^-n] / r
  const npv = -capex + savings * (1 - Math.pow(1 + r, -life)) / r;
  const roi = (savings * life - capex) / capex * 100;
  const paybackMonths = capex / savings * 12 + (s.paybackExtMonths ?? 0);
  return { capex, savings, life, npv, roi, paybackMonths };
}

function ScenariosTab() {
  const [down, setDown] = useState<ScenarioInputs>({ capexAdj: 10, savingsAdj: -15 });
  const [stress, setStress] = useState<ScenarioInputs>({
    capexAdj: 20, savingsAdj: -30, lifeYears: 12, paybackExtMonths: 12,
  });

  const base = computeScenario({ capexAdj: 0, savingsAdj: 0 });
  const downCase = computeScenario(down);
  const stressCase = computeScenario(stress);

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-3">
        <ScenarioCard title="Base Case" tone="base" rec={recommendation(base.npv)}>
          <Metric label="Total Capex" value={formatINR(base.capex)} />
          <Metric label="Annual Savings" value={formatINR(base.savings)} />
          <Metric label="Discount Rate" value={`${BASE.discount}%`} />
          <Metric label="Useful Life" value={`${base.life} yrs`} />
          <Metric label="NPV" value={formatINR(base.npv)} />
          <Metric label="ROI" value={`${base.roi.toFixed(1)}%`} />
          <Metric label="Payback" value={`${(base.paybackMonths / 12).toFixed(1)} yrs`} />
          <p className="pt-2 text-[11px] text-muted-foreground">
            Read-only · pulled from Stage 2 financials.
          </p>
        </ScenarioCard>

        <ScenarioCard title="Downside Case" tone="down" rec={recommendation(downCase.npv)}>
          <SliderRow
            label="Capex overrun"
            value={down.capexAdj}
            onChange={(v) => setDown({ ...down, capexAdj: v })}
            min={0} max={40} suffix="%"
          />
          <SliderRow
            label="Savings shortfall"
            value={down.savingsAdj}
            onChange={(v) => setDown({ ...down, savingsAdj: v })}
            min={-40} max={0} suffix="%"
          />
          <div className="border-t pt-2 mt-2 space-y-1">
            <Metric label="Adj. Capex" value={formatINR(downCase.capex)} />
            <Metric label="Adj. Savings" value={formatINR(downCase.savings)} />
            <Metric label="NPV" value={formatINR(downCase.npv)} delta={downCase.npv - base.npv} />
            <Metric label="ROI" value={`${downCase.roi.toFixed(1)}%`} delta={downCase.roi - base.roi} />
            <Metric label="Payback" value={`${(downCase.paybackMonths / 12).toFixed(1)} yrs`} delta={-(downCase.paybackMonths - base.paybackMonths)} />
          </div>
        </ScenarioCard>

        <ScenarioCard title="Stress Case" tone="stress" rec={recommendation(stressCase.npv)}>
          <SliderRow
            label="Capex overrun"
            value={stress.capexAdj}
            onChange={(v) => setStress({ ...stress, capexAdj: v })}
            min={0} max={60} suffix="%"
          />
          <SliderRow
            label="Savings shortfall"
            value={stress.savingsAdj}
            onChange={(v) => setStress({ ...stress, savingsAdj: v })}
            min={-60} max={0} suffix="%"
          />
          <SliderRow
            label="Useful life"
            value={stress.lifeYears ?? 15}
            onChange={(v) => setStress({ ...stress, lifeYears: v })}
            min={5} max={15} suffix=" yrs"
          />
          <SliderRow
            label="Payback extension"
            value={stress.paybackExtMonths ?? 0}
            onChange={(v) => setStress({ ...stress, paybackExtMonths: v })}
            min={0} max={36} suffix=" mo"
          />
          <div className="border-t pt-2 mt-2 space-y-1">
            <Metric label="NPV" value={formatINR(stressCase.npv)} delta={stressCase.npv - base.npv} />
            <Metric label="ROI" value={`${stressCase.roi.toFixed(1)}%`} delta={stressCase.roi - base.roi} />
            <Metric label="Payback" value={`${(stressCase.paybackMonths / 12).toFixed(1)} yrs`} delta={-(stressCase.paybackMonths - base.paybackMonths)} />
          </div>
        </ScenarioCard>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Scenario Comparison</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="py-2 pr-3">Metric</th>
                <th className="py-2 pr-3">Base Case</th>
                <th className="py-2 pr-3">Downside</th>
                <th className="py-2 pr-3">Stress</th>
              </tr>
            </thead>
            <tbody>
              <CompareRow label="Total Capex (₹)" base={base.capex} d={downCase.capex} s={stressCase.capex} format={formatINR} betterLower />
              <CompareRow label="Annual Savings (₹)" base={base.savings} d={downCase.savings} s={stressCase.savings} format={formatINR} />
              <CompareRow label="NPV (₹)" base={base.npv} d={downCase.npv} s={stressCase.npv} format={formatINR} />
              <CompareRow label="ROI (%)" base={base.roi} d={downCase.roi} s={stressCase.roi} format={(v) => `${v.toFixed(1)}%`} />
              <CompareRow label="Payback (months)" base={base.paybackMonths} d={downCase.paybackMonths} s={stressCase.paybackMonths} format={(v) => `${v.toFixed(0)} mo`} betterLower />
            </tbody>
          </table>
        </CardContent>
      </Card>
    </>
  );
}

function recommendation(npv: number): { label: string; tone: "go" | "caution" | "stop" } {
  if (npv > BASE.capex * 0.2) return { label: "Go", tone: "go" };
  if (npv > 0) return { label: "Caution", tone: "caution" };
  return { label: "Stop", tone: "stop" };
}

function ScenarioCard({
  title,
  tone,
  rec,
  children,
}: {
  title: string;
  tone: "base" | "down" | "stress";
  rec: { label: string; tone: "go" | "caution" | "stop" };
  children: React.ReactNode;
}) {
  return (
    <Card
      className={cn(
        tone === "base" && "border-foreground/15 bg-muted/30",
        tone === "down" && "border-amber-400/50",
        tone === "stress" && "border-destructive/40",
      )}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <Badge
            className={cn(
              "text-[10px] border",
              rec.tone === "go" && "bg-emerald-500 text-white border-emerald-500",
              rec.tone === "caution" && "bg-amber-400 text-amber-950 border-amber-400",
              rec.tone === "stop" && "bg-destructive text-destructive-foreground border-destructive",
            )}
          >
            {rec.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">{children}</CardContent>
    </Card>
  );
}

function Metric({ label, value, delta }: { label: string; value: string; delta?: number }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground text-xs">{label}</span>
      <span className="font-mono text-sm">
        {value}
        {delta !== undefined && delta !== 0 && (
          <span
            className={cn(
              "ml-2 text-[10px]",
              delta > 0 ? "text-emerald-600" : "text-destructive",
            )}
          >
            {delta > 0 ? "▲" : "▼"}
          </span>
        )}
      </span>
    </div>
  );
}

function SliderRow({
  label, value, onChange, min, max, suffix,
}: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; suffix?: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono">{value > 0 && min < 0 ? "+" : ""}{value}{suffix}</span>
      </div>
      <Slider
        min={min}
        max={max}
        step={1}
        value={[value]}
        onValueChange={(v) => onChange(v[0])}
      />
    </div>
  );
}

function CompareRow({
  label, base, d, s, format, betterLower,
}: { label: string; base: number; d: number; s: number; format: (v: number) => string; betterLower?: boolean }) {
  const cls = (v: number) => {
    if (Math.abs(v - base) < 0.001) return "";
    const better = betterLower ? v < base : v > base;
    return better ? "text-emerald-600" : "text-destructive";
  };
  return (
    <tr className="border-b last:border-b-0">
      <td className="py-2.5 pr-3 text-muted-foreground">{label}</td>
      <td className="py-2.5 pr-3 font-mono">{format(base)}</td>
      <td className={cn("py-2.5 pr-3 font-mono", cls(d))}>{format(d)}</td>
      <td className={cn("py-2.5 pr-3 font-mono", cls(s))}>{format(s)}</td>
    </tr>
  );
}

// ── Gate 3 sign-off ──────────────────────────────────────────────────────────
function GateSignoff() {
  const checks = [
    { label: "All identified risks have a documented mitigation plan", ok: true },
    { label: "No Extreme residual risks remain without an owner", ok: true },
    { label: "Base, Downside and Stress scenarios all modelled", ok: true },
    { label: "Treasury sign-off on FX & commodity hedges", ok: true },
    { label: "HSE & Statutory approvals on file", ok: false },
    { label: "Plant Head endorsement of residual risk profile", ok: false },
  ];
  const ready = checks.every((c) => c.ok);

  return (
    <Card className="border-amber-400/50 bg-amber-50/40">
      <CardHeader>
        <CardTitle className="text-sm font-medium inline-flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-amber-600" /> Gate 3 Sign-Off Readiness
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="grid gap-2 md:grid-cols-2">
          {checks.map((c) => (
            <li
              key={c.label}
              className="flex items-start gap-2 rounded-md border bg-background/60 p-2.5 text-sm"
            >
              {c.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              )}
              <span className={c.ok ? "" : "text-muted-foreground"}>{c.label}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
          <p className="text-xs text-muted-foreground inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            2 items pending — HSE clearance and Plant Head endorsement.
          </p>
          <Button disabled={!ready}>
            Submit for Gate 3 Sign-Off
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}