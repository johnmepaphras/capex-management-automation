import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileUp,
  Medal,
  Pencil,
  Plus,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import { PageShell } from "@/components/shell/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

export const Route = createFileRoute("/_authenticated/value-chain/vendor-selection")({
  component: Page,
});

// ── Data model ───────────────────────────────────────────────────────────────
type Relationship = "Existing" | "New" | "Blacklisted";

interface Supplier {
  id: string;
  name: string;
  category: string;
  geography: "Domestic" | "Import";
  country: string;
  relationship: Relationship;
  capability: string;
  contact: string;
  email: string;
  shortlisted: boolean;
}

const CATEGORIES = ["Heavy Machinery", "Electricals", "Automation", "Civil", "MEP", "IT/OT"];

const INITIAL_SUPPLIERS: Supplier[] = [
  { id: "S-01", name: "Schuler India Pvt Ltd", category: "Heavy Machinery", geography: "Import", country: "Germany / IN", relationship: "Existing", capability: "Robotic wire drawing & coiling lines; full automation stack with Siemens TIA.", contact: "Klaus Berger", email: "k.berger@schuler.com", shortlisted: true },
  { id: "S-02", name: "Niehoff Endex India", category: "Heavy Machinery", geography: "Import", country: "Germany / IN", relationship: "Existing", capability: "Bull-block drawing machines, multi-wire lines; spares hub at Pune.", contact: "Sanjay Mehra", email: "s.mehra@niehoff.in", shortlisted: true },
  { id: "S-03", name: "Rajoo Engineers Ltd", category: "Heavy Machinery", geography: "Domestic", country: "India", relationship: "New", capability: "Indigenous wire-drawing solutions; competitive on price, weaker on automation.", contact: "Hemal Patel", email: "hemal@rajoo.com", shortlisted: true },
  { id: "S-04", name: "Siemens Ltd (India)", category: "Automation", geography: "Domestic", country: "India", relationship: "Existing", capability: "Drives, PLC, SCADA & MES integration for plant-wide OT.", contact: "Rohan Kapoor", email: "rohan.kapoor@siemens.com", shortlisted: true },
  { id: "S-05", name: "Larsen & Toubro — Electrical", category: "Electricals", geography: "Domestic", country: "India", relationship: "Existing", capability: "11 kV switchgear, transformers, LT panels; end-to-end EPC.", contact: "Asha Krishnan", email: "asha.k@lntebg.com", shortlisted: false },
  { id: "S-06", name: "ABB India", category: "Electricals", geography: "Domestic", country: "India", relationship: "Existing", capability: "Drives & motors; aligned to Polycab standardisation list.", contact: "Vivek Rao", email: "vivek.rao@in.abb.com", shortlisted: false },
  { id: "S-07", name: "Wuxi Tongda Tech", category: "Heavy Machinery", geography: "Import", country: "China", relationship: "Blacklisted", capability: "Low-cost coiling lines — failed 2024 QC audit; deferred until re-audit.", contact: "Wei Liu", email: "w.liu@wuxitd.cn", shortlisted: false },
];

// ── Evaluation criteria ──────────────────────────────────────────────────────
interface Criterion {
  id: string;
  label: string;
  weight: number; // 0-100
}
const INITIAL_CRITERIA: Criterion[] = [
  { id: "tech", label: "Technical fit / specification compliance", weight: 30 },
  { id: "price", label: "Commercial competitiveness", weight: 25 },
  { id: "delivery", label: "Delivery & lead time", weight: 15 },
  { id: "service", label: "After-sales & spares network", weight: 10 },
  { id: "compliance", label: "QMS, HSE & statutory compliance", weight: 10 },
  { id: "track", label: "Past track record with Polycab", weight: 10 },
];

// ── Bids ─────────────────────────────────────────────────────────────────────
interface Bid {
  supplierId: string;
  received: boolean;
  receivedDate: string;
  quoted: number;
  negotiated: number;
  finalPrice: number;
  notes: string;
}

const INITIAL_BIDS: Record<string, Bid> = {
  "S-01": { supplierId: "S-01", received: true, receivedDate: "2026-05-08", quoted: 612000000, negotiated: 564000000, finalPrice: 542000000, notes: "Includes 24-mo warranty + 2 commissioning engineers." },
  "S-02": { supplierId: "S-02", received: true, receivedDate: "2026-05-10", quoted: 598000000, negotiated: 575000000, finalPrice: 575000000, notes: "Strong on price; weaker on PLC integration scope." },
  "S-03": { supplierId: "S-03", received: true, receivedDate: "2026-05-12", quoted: 478000000, negotiated: 462000000, finalPrice: 462000000, notes: "Lowest price; manual automation, requires 3rd-party integrator." },
  "S-04": { supplierId: "S-04", received: false, receivedDate: "", quoted: 0, negotiated: 0, finalPrice: 0, notes: "RFQ raised separately for OT/automation scope." },
};

// ── Page ─────────────────────────────────────────────────────────────────────
function Page() {
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [criteria, setCriteria] = useState<Criterion[]>(INITIAL_CRITERIA);
  const [scores, setScores] = useState<Record<string, Record<string, number>>>(() => seedScores(INITIAL_SUPPLIERS, INITIAL_CRITERIA));
  const [bids, setBids] = useState<Record<string, Bid>>(INITIAL_BIDS);
  const [confirmedVendorId, setConfirmedVendorId] = useState<string | null>("S-01");

  const shortlisted = suppliers.filter((s) => s.shortlisted);

  return (
    <PageShell
      title="Sourcing & Vendor Selection"
      description="Supplier discovery, evaluation scorecard, RFQ tracking and PO/contract finalisation for project PCB-2026-047 — Wire Drawing Machine Upgrade, Halol."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-violet-700 text-white border-violet-700 hover:bg-violet-700">
            Stage 4 — Sourcing & Vendor Selection
          </Badge>
          <Badge variant="outline" className="border-emerald-500/50 text-emerald-700 bg-emerald-500/10">
            Gate 3 Passed · Gate 4 Pending
          </Badge>
        </div>
      }
    >
      <Tabs defaultValue="ecosystem" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 md:w-auto md:inline-flex md:grid-cols-4">
          <TabsTrigger value="ecosystem">Supplier Ecosystem</TabsTrigger>
          <TabsTrigger value="evaluation">Vendor Evaluation</TabsTrigger>
          <TabsTrigger value="rfq">RFQ / RFP</TabsTrigger>
          <TabsTrigger value="procurement">Procurement Plan</TabsTrigger>
        </TabsList>

        <TabsContent value="ecosystem" className="space-y-4">
          <EcosystemTab suppliers={suppliers} setSuppliers={setSuppliers} />
        </TabsContent>
        <TabsContent value="evaluation" className="space-y-4">
          <EvaluationTab
            vendors={shortlisted}
            criteria={criteria}
            setCriteria={setCriteria}
            scores={scores}
            setScores={setScores}
            confirmedVendorId={confirmedVendorId}
            setConfirmedVendorId={setConfirmedVendorId}
          />
        </TabsContent>
        <TabsContent value="rfq" className="space-y-4">
          <RfqTab vendors={shortlisted} bids={bids} setBids={setBids} />
        </TabsContent>
        <TabsContent value="procurement" className="space-y-4">
          <ProcurementTab
            vendor={shortlisted.find((s) => s.id === confirmedVendorId) ?? shortlisted[0]}
            bid={confirmedVendorId ? bids[confirmedVendorId] : undefined}
          />
        </TabsContent>
      </Tabs>

      <GateSignoff
        suppliers={suppliers}
        bids={bids}
        confirmedVendorId={confirmedVendorId}
      />
    </PageShell>
  );
}

function seedScores(suppliers: Supplier[], crits: Criterion[]) {
  const presets: Record<string, Record<string, number>> = {
    "S-01": { tech: 5, price: 3, delivery: 4, service: 5, compliance: 5, track: 5 },
    "S-02": { tech: 4, price: 4, delivery: 4, service: 4, compliance: 4, track: 5 },
    "S-03": { tech: 3, price: 5, delivery: 5, service: 3, compliance: 3, track: 2 },
    "S-04": { tech: 4, price: 3, delivery: 3, service: 5, compliance: 5, track: 5 },
  };
  const out: Record<string, Record<string, number>> = {};
  suppliers.filter((s) => s.shortlisted).forEach((s) => {
    out[s.id] = {};
    crits.forEach((c) => { out[s.id][c.id] = presets[s.id]?.[c.id] ?? 3; });
  });
  return out;
}

// ── Tab 1: Ecosystem ─────────────────────────────────────────────────────────
function EcosystemTab({
  suppliers, setSuppliers,
}: { suppliers: Supplier[]; setSuppliers: (s: Supplier[]) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Supplier | null>(null);

  const summary = {
    total: suppliers.length,
    shortlisted: suppliers.filter((s) => s.shortlisted).length,
    domestic: suppliers.filter((s) => s.geography === "Domestic").length,
    imp: suppliers.filter((s) => s.geography === "Import").length,
  };

  const toggle = (id: string) =>
    setSuppliers(suppliers.map((s) => (s.id === id ? { ...s, shortlisted: !s.shortlisted } : s)));

  const openNew = () => {
    setDraft({
      id: `S-${String(suppliers.length + 1).padStart(2, "0")}`,
      name: "", category: CATEGORIES[0], geography: "Domestic", country: "India",
      relationship: "New", capability: "", contact: "", email: "", shortlisted: false,
    });
    setOpen(true);
  };

  const onSave = () => {
    if (!draft) return;
    const exists = suppliers.find((s) => s.id === draft.id);
    setSuppliers(exists ? suppliers.map((s) => (s.id === draft.id ? draft : s)) : [...suppliers, draft]);
    setOpen(false);
  };

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        <Kpi label="Total Suppliers" value={summary.total} />
        <Kpi label="Shortlisted" value={summary.shortlisted} tone="accent" />
        <Kpi label="Domestic" value={summary.domestic} />
        <Kpi label="Import" value={summary.imp} />
      </div>

      <div className="flex items-center gap-2">
        <Button size="sm" onClick={openNew}>
          <Plus className="mr-1.5 h-4 w-4" /> Add Supplier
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
                <th className="py-2 pr-3">Supplier</th>
                <th className="py-2 pr-3">Category</th>
                <th className="py-2 pr-3">Geography</th>
                <th className="py-2 pr-3">Relationship</th>
                <th className="py-2 pr-3">Capability</th>
                <th className="py-2 pr-3 text-center">Shortlisted</th>
                <th className="py-2 pr-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((s) => (
                <tr
                  key={s.id}
                  className={cn(
                    "border-b last:border-b-0 align-top transition-colors",
                    s.shortlisted && "bg-accent/5",
                  )}
                >
                  <td className="py-3 pr-3">
                    <p className="font-medium">{s.name}</p>
                    <p className="text-[11px] text-muted-foreground font-mono">{s.id}</p>
                  </td>
                  <td className="py-3 pr-3 text-xs">{s.category}</td>
                  <td className="py-3 pr-3 text-xs">
                    {s.geography} <span className="text-muted-foreground">· {s.country}</span>
                  </td>
                  <td className="py-3 pr-3"><RelChip rel={s.relationship} /></td>
                  <td className="py-3 pr-3 max-w-[280px] text-[12px] text-muted-foreground">
                    <span className="line-clamp-2">{s.capability}</span>
                  </td>
                  <td className="py-3 pr-3 text-center">
                    <Switch
                      checked={s.shortlisted}
                      onCheckedChange={() => toggle(s.id)}
                      disabled={s.relationship === "Blacklisted"}
                    />
                  </td>
                  <td className="py-3 pr-3 text-right">
                    <Button
                      size="icon" variant="ghost" className="h-7 w-7"
                      onClick={() => { setDraft(s); setOpen(true); }}
                    >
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
            <SheetTitle>{draft && suppliers.find(s => s.id === draft.id) ? `Edit ${draft.id}` : "Add Supplier"}</SheetTitle>
            <SheetDescription>Capture supplier profile and capability for evaluation.</SheetDescription>
          </SheetHeader>
          {draft && (
            <div className="space-y-3 py-4">
              <Field label="Supplier Name">
                <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Category">
                  <Select value={draft.category} onValueChange={(v) => setDraft({ ...draft, category: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                <Field label="Geography">
                  <Select value={draft.geography} onValueChange={(v: "Domestic" | "Import") => setDraft({ ...draft, geography: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Domestic">Domestic</SelectItem>
                      <SelectItem value="Import">Import</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Country">
                  <Input value={draft.country} onChange={(e) => setDraft({ ...draft, country: e.target.value })} />
                </Field>
                <Field label="Prior Relationship">
                  <Select value={draft.relationship} onValueChange={(v: Relationship) => setDraft({ ...draft, relationship: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Existing">Existing</SelectItem>
                      <SelectItem value="New">New</SelectItem>
                      <SelectItem value="Blacklisted">Blacklisted</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <Field label="Capability Summary">
                <Textarea rows={3} value={draft.capability} onChange={(e) => setDraft({ ...draft, capability: e.target.value })} />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Contact Person">
                  <Input value={draft.contact} onChange={(e) => setDraft({ ...draft, contact: e.target.value })} />
                </Field>
                <Field label="Email">
                  <Input type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
                </Field>
              </div>
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <p className="text-sm font-medium">Shortlist for evaluation</p>
                  <p className="text-[11px] text-muted-foreground">Shortlisted suppliers appear on the Evaluation tab.</p>
                </div>
                <Switch
                  checked={draft.shortlisted}
                  onCheckedChange={(v) => setDraft({ ...draft, shortlisted: v })}
                  disabled={draft.relationship === "Blacklisted"}
                />
              </div>
            </div>
          )}
          <SheetFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={onSave} disabled={!draft?.name}>Save Supplier</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}

function RelChip({ rel }: { rel: Relationship }) {
  const map: Record<Relationship, string> = {
    Existing: "border-emerald-500/40 text-emerald-700 bg-emerald-500/10",
    New: "border-blue-500/40 text-blue-700 bg-blue-500/10",
    Blacklisted: "border-destructive/40 text-destructive bg-destructive/10",
  };
  return <Badge variant="outline" className={cn("text-[10px]", map[rel])}>{rel}</Badge>;
}

// ── Tab 2: Evaluation ────────────────────────────────────────────────────────
function EvaluationTab({
  vendors, criteria, setCriteria, scores, setScores, confirmedVendorId, setConfirmedVendorId,
}: {
  vendors: Supplier[];
  criteria: Criterion[];
  setCriteria: (c: Criterion[]) => void;
  scores: Record<string, Record<string, number>>;
  setScores: (s: Record<string, Record<string, number>>) => void;
  confirmedVendorId: string | null;
  setConfirmedVendorId: (id: string | null) => void;
}) {
  const totalWeight = criteria.reduce((s, c) => s + c.weight, 0);
  const weightsOk = totalWeight === 100;

  const totals = useMemo(() => {
    const out: Record<string, number> = {};
    vendors.forEach((v) => {
      const vs = scores[v.id] ?? {};
      out[v.id] = criteria.reduce((sum, c) => sum + (vs[c.id] ?? 0) * c.weight, 0) / 5;
      // produces weighted % out of 100 (since max score 5 * weight / 5 = weight)
    });
    return out;
  }, [vendors, criteria, scores]);

  const ranked = [...vendors].sort((a, b) => (totals[b.id] ?? 0) - (totals[a.id] ?? 0));
  const rankMap: Record<string, number> = {};
  ranked.forEach((v, i) => { rankMap[v.id] = i + 1; });
  const top = ranked[0];

  const updateScore = (vendorId: string, critId: string, val: number) => {
    setScores({
      ...scores,
      [vendorId]: { ...(scores[vendorId] ?? {}), [critId]: val },
    });
  };

  const updateWeight = (critId: string, w: number) =>
    setCriteria(criteria.map((c) => (c.id === critId ? { ...c, weight: Math.max(0, Math.min(100, w)) } : c)));

  if (vendors.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          No shortlisted vendors. Shortlist suppliers in the Ecosystem tab to begin evaluation.
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-sm font-medium">Criteria Weights</CardTitle>
            <Badge
              variant="outline"
              className={cn(
                "text-[11px]",
                weightsOk
                  ? "border-emerald-500/40 text-emerald-700 bg-emerald-500/10"
                  : "border-destructive/40 text-destructive bg-destructive/10",
              )}
            >
              {weightsOk ? <CheckCircle2 className="mr-1 h-3 w-3" /> : <AlertTriangle className="mr-1 h-3 w-3" />}
              Total: {totalWeight}% {weightsOk ? "" : "(must equal 100%)"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 md:grid-cols-2">
            {criteria.map((c) => (
              <div key={c.id} className="flex items-center gap-2 rounded-md border bg-muted/20 p-2">
                <span className="flex-1 text-sm">{c.label}</span>
                <Input
                  type="number"
                  min={0} max={100}
                  className="h-8 w-20 text-right font-mono"
                  value={c.weight}
                  onChange={(e) => updateWeight(c.id, Number(e.target.value) || 0)}
                />
                <span className="text-xs text-muted-foreground">%</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Vendor Comparison Matrix</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b">
              <tr>
                <th className="py-3 pr-3 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                  Criteria (weight)
                </th>
                {vendors.map((v) => (
                  <th key={v.id} className="py-3 px-3 text-center min-w-[160px]">
                    <div className="flex flex-col items-center gap-1">
                      <RankBadge rank={rankMap[v.id]} />
                      <p className="text-sm font-medium leading-tight">{v.name}</p>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {criteria.map((c) => (
                <tr key={c.id} className="border-b">
                  <td className="py-3 pr-3">
                    <p className="text-sm">{c.label}</p>
                    <p className="text-[11px] text-muted-foreground">Weight {c.weight}%</p>
                  </td>
                  {vendors.map((v) => (
                    <td key={v.id} className="py-3 px-3 text-center">
                      <StarInput
                        value={scores[v.id]?.[c.id] ?? 0}
                        onChange={(val) => updateScore(v.id, c.id, val)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="bg-muted/30">
                <td className="py-4 pr-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Weighted Total Score
                </td>
                {vendors.map((v) => (
                  <td key={v.id} className="py-4 px-3 text-center">
                    <p className="font-serif text-2xl text-accent">{totals[v.id].toFixed(1)}</p>
                    <p className="text-[10px] text-muted-foreground">out of 100</p>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>

      {top && (
        <Card className="border-accent/40 bg-accent/5">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex items-start gap-3">
              <Medal className="h-8 w-8 text-accent shrink-0" />
              <div>
                <Badge className="bg-accent text-accent-foreground border-accent mb-1">Recommended Vendor</Badge>
                <h3 className="font-serif text-xl">{top.name}</h3>
                <p className="text-sm text-muted-foreground max-w-xl">{top.capability}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Weighted score <span className="font-mono font-semibold text-accent">{totals[top.id].toFixed(1)} / 100</span>
                  · {top.relationship} relationship · {top.geography}
                </p>
              </div>
            </div>
            <Button
              size="lg"
              onClick={() => setConfirmedVendorId(top.id)}
              disabled={confirmedVendorId === top.id}
            >
              {confirmedVendorId === top.id ? (
                <><CheckCircle2 className="mr-1.5 h-4 w-4" /> Vendor Confirmed</>
              ) : (
                "Confirm Vendor Selection"
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </>
  );
}

function RankBadge({ rank }: { rank: number }) {
  const map: Record<number, string> = {
    1: "bg-amber-400 text-amber-950 border-amber-500",
    2: "bg-zinc-300 text-zinc-900 border-zinc-400",
    3: "bg-orange-300 text-orange-950 border-orange-400",
  };
  const cls = map[rank] ?? "bg-muted text-muted-foreground border-border";
  return (
    <span className={cn("inline-flex h-6 min-w-[2rem] items-center justify-center rounded-full border px-2 text-[10px] font-semibold", cls)}>
      #{rank}
    </span>
  );
}

function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className="p-0.5 transition-transform hover:scale-110"
          aria-label={`Score ${n}`}
        >
          <Star
            className={cn(
              "h-4 w-4",
              n <= value ? "fill-accent text-accent" : "text-muted-foreground/40",
            )}
          />
        </button>
      ))}
    </div>
  );
}

// ── Tab 3: RFQ ───────────────────────────────────────────────────────────────
function RfqTab({
  vendors, bids, setBids,
}: { vendors: Supplier[]; bids: Record<string, Bid>; setBids: (b: Record<string, Bid>) => void }) {
  const [clarifications, setClarifications] = useState<{ id: number; vendor: string; q: string; a: string; date: string }[]>([
    { id: 1, vendor: "Schuler India Pvt Ltd", q: "Confirm guaranteed throughput under 0.6 mm copper rod input.", a: "Confirmed 4.2 t/hr at 99.2% uptime; PG test will validate.", date: "06 May 2026" },
    { id: 2, vendor: "Rajoo Engineers Ltd", q: "What is the proposed PLC/SCADA stack?", a: "Allen-Bradley Compact GuideLogix + FactoryTalk. Integration via 3rd party.", date: "11 May 2026" },
  ]);
  const [showClar, setShowClar] = useState(false);
  const [clarDraft, setClarDraft] = useState({ vendor: vendors[0]?.name ?? "", q: "", a: "" });

  const receivedBids = Object.values(bids).filter((b) => b.received);
  const minBid = Math.min(...receivedBids.map((b) => b.finalPrice || b.quoted));
  const maxBid = Math.max(...receivedBids.map((b) => b.finalPrice || b.quoted));

  const update = (id: string, patch: Partial<Bid>) =>
    setBids({ ...bids, [id]: { ...(bids[id] ?? { supplierId: id, received: false, receivedDate: "", quoted: 0, negotiated: 0, finalPrice: 0, notes: "" }), ...patch } });

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">RFQ / RFP Header</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          <Field label="Document Type">
            <Select defaultValue="RFQ">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="RFQ">RFQ — Request for Quotation</SelectItem>
                <SelectItem value="RFP">RFP — Request for Proposal</SelectItem>
                <SelectItem value="RFI">RFI — Request for Information</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Issue Date"><Input type="date" defaultValue="2026-04-22" /></Field>
          <Field label="Response Deadline"><Input type="date" defaultValue="2026-05-15" /></Field>
          <div className="flex items-end">
            <Button variant="outline" className="w-full">
              <FileUp className="mr-1.5 h-4 w-4" /> Upload Scope of Supply
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">Vendor Bid Tracking</CardTitle>
            <p className="text-[11px] text-muted-foreground">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 mr-1" /> Lowest
              <span className="inline-block h-2 w-2 rounded-full bg-destructive ml-3 mr-1" /> Highest
            </p>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="py-2 pr-3">Vendor</th>
                <th className="py-2 pr-3">Bid Received</th>
                <th className="py-2 pr-3 text-right">Quoted (₹)</th>
                <th className="py-2 pr-3 text-right">Negotiated (₹)</th>
                <th className="py-2 pr-3 text-right">Final (₹)</th>
                <th className="py-2 pr-3">Document</th>
                <th className="py-2 pr-3">Notes</th>
              </tr>
            </thead>
            <tbody>
              {vendors.map((v) => {
                const b = bids[v.id] ?? { supplierId: v.id, received: false, receivedDate: "", quoted: 0, negotiated: 0, finalPrice: 0, notes: "" };
                const final = b.finalPrice || b.quoted;
                const isMin = b.received && final === minBid;
                const isMax = b.received && final === maxBid && minBid !== maxBid;
                return (
                  <tr key={v.id} className="border-b last:border-b-0 align-top">
                    <td className="py-3 pr-3 font-medium">{v.name}</td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={b.received}
                          onCheckedChange={(val) => update(v.id, { received: val, receivedDate: val ? (b.receivedDate || new Date().toISOString().slice(0, 10)) : "" })}
                        />
                        {b.received && (
                          <Input
                            type="date"
                            className="h-8 w-36"
                            value={b.receivedDate}
                            onChange={(e) => update(v.id, { receivedDate: e.target.value })}
                          />
                        )}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-right">
                      <Input
                        type="number" className="h-8 w-36 text-right font-mono"
                        value={b.quoted || ""}
                        onChange={(e) => update(v.id, { quoted: Number(e.target.value) || 0 })}
                        disabled={!b.received}
                      />
                    </td>
                    <td className="py-3 pr-3 text-right">
                      <Input
                        type="number" className="h-8 w-36 text-right font-mono"
                        value={b.negotiated || ""}
                        onChange={(e) => update(v.id, { negotiated: Number(e.target.value) || 0 })}
                        disabled={!b.received}
                      />
                    </td>
                    <td className={cn(
                      "py-3 pr-3 text-right",
                      isMin && "bg-emerald-500/10",
                      isMax && "bg-destructive/10",
                    )}>
                      <Input
                        type="number"
                        className={cn(
                          "h-8 w-36 text-right font-mono font-semibold",
                          isMin && "text-emerald-700",
                          isMax && "text-destructive",
                        )}
                        value={b.finalPrice || ""}
                        onChange={(e) => update(v.id, { finalPrice: Number(e.target.value) || 0 })}
                        disabled={!b.received}
                      />
                    </td>
                    <td className="py-3 pr-3">
                      <Button size="sm" variant="outline" className="h-8" disabled={!b.received}>
                        <Upload className="mr-1 h-3 w-3" /> Upload
                      </Button>
                    </td>
                    <td className="py-3 pr-3 max-w-[220px] text-[11px] text-muted-foreground">{b.notes}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">Clarification Log</CardTitle>
            <Button size="sm" variant="outline" onClick={() => setShowClar(true)}>
              <Plus className="mr-1 h-3 w-3" /> Add Clarification
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {clarifications.map((c) => (
            <div key={c.id} className="rounded-md border bg-muted/20 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">{c.vendor}</span>
                <span className="text-muted-foreground">{c.date}</span>
              </div>
              <p className="mt-2 text-sm"><span className="font-semibold text-accent">Q:</span> {c.q}</p>
              <p className="mt-1 text-sm"><span className="font-semibold text-emerald-700">A:</span> {c.a}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Sheet open={showClar} onOpenChange={setShowClar}>
        <SheetContent side="right" className="sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Add Clarification</SheetTitle>
            <SheetDescription>Track formal vendor Q&A for audit trail.</SheetDescription>
          </SheetHeader>
          <div className="space-y-3 py-4">
            <Field label="Vendor">
              <Select value={clarDraft.vendor} onValueChange={(v) => setClarDraft({ ...clarDraft, vendor: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {vendors.map((v) => <SelectItem key={v.id} value={v.name}>{v.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Question">
              <Textarea rows={3} value={clarDraft.q} onChange={(e) => setClarDraft({ ...clarDraft, q: e.target.value })} />
            </Field>
            <Field label="Response (if received)">
              <Textarea rows={3} value={clarDraft.a} onChange={(e) => setClarDraft({ ...clarDraft, a: e.target.value })} />
            </Field>
          </div>
          <SheetFooter>
            <Button variant="outline" onClick={() => setShowClar(false)}>Cancel</Button>
            <Button onClick={() => {
              setClarifications([...clarifications, { id: Date.now(), ...clarDraft, date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) }]);
              setClarDraft({ vendor: vendors[0]?.name ?? "", q: "", a: "" });
              setShowClar(false);
            }} disabled={!clarDraft.q}>Save</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}

// ── Tab 4: Procurement Plan ──────────────────────────────────────────────────
interface Milestone {
  id: number;
  description: string;
  dueDate: string;
  amount: number;
  status: "Pending" | "Paid";
  paymentDate: string;
}

function ProcurementTab({ vendor, bid }: { vendor?: Supplier; bid?: Bid }) {
  const contractValue = bid?.finalPrice ?? 542000000;
  const [contract, setContract] = useState({
    number: "PO-HAL-2614",
    signedDate: "2026-05-18",
    deliveryDate: "2026-09-10",
    terms: "10% advance / 80% milestone / 10% on commissioning",
    location: "Halol Plant — Bay 7, Gujarat",
  });
  const [milestones, setMilestones] = useState<Milestone[]>([
    { id: 1, description: "Advance against PO", dueDate: "2026-05-25", amount: contractValue * 0.10, status: "Paid", paymentDate: "2026-05-26" },
    { id: 2, description: "FAT Clearance at Göppingen", dueDate: "2026-07-10", amount: contractValue * 0.30, status: "Paid", paymentDate: "2026-07-14" },
    { id: 3, description: "Sea Despatch (BL handover)", dueDate: "2026-08-05", amount: contractValue * 0.30, status: "Paid", paymentDate: "2026-08-08" },
    { id: 4, description: "Site Delivery & Inspection", dueDate: "2026-09-15", amount: contractValue * 0.20, status: "Pending", paymentDate: "" },
    { id: 5, description: "Commissioning & PG Test", dueDate: "2026-10-30", amount: contractValue * 0.10, status: "Pending", paymentDate: "" },
  ]);

  const paid = milestones.filter((m) => m.status === "Paid").reduce((s, m) => s + m.amount, 0);
  const outstanding = contractValue - paid;

  const update = (id: number, patch: Partial<Milestone>) =>
    setMilestones(milestones.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const remove = (id: number) => setMilestones(milestones.filter((m) => m.id !== id));
  const addRow = () => setMilestones([...milestones, {
    id: Date.now(), description: "", dueDate: "", amount: 0, status: "Pending", paymentDate: "",
  }]);

  if (!vendor) {
    return (
      <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">
        Confirm a vendor in the Evaluation tab to draft the procurement plan.
      </CardContent></Card>
    );
  }

  return (
    <>
      <Card className="border-accent/40 bg-accent/5">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
          <div>
            <Badge className="bg-accent text-accent-foreground border-accent mb-1">Confirmed Vendor</Badge>
            <h3 className="font-serif text-lg">{vendor.name}</h3>
            <p className="text-xs text-muted-foreground">{vendor.country} · {vendor.relationship}</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Final Negotiated Price</p>
            <p className="font-serif text-2xl text-accent">{formatINR(contractValue)}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm font-medium">Contract Details</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          <Field label="Contract / PO Number">
            <Input value={contract.number} onChange={(e) => setContract({ ...contract, number: e.target.value })} />
          </Field>
          <Field label="Contract Value">
            <Input value={formatINR(contractValue)} readOnly className="font-mono" />
          </Field>
          <Field label="Signed Date">
            <Input type="date" value={contract.signedDate} onChange={(e) => setContract({ ...contract, signedDate: e.target.value })} />
          </Field>
          <Field label="Expected Delivery">
            <Input type="date" value={contract.deliveryDate} onChange={(e) => setContract({ ...contract, deliveryDate: e.target.value })} />
          </Field>
          <Field label="Payment Terms">
            <Input value={contract.terms} onChange={(e) => setContract({ ...contract, terms: e.target.value })} />
          </Field>
          <Field label="Delivery Location">
            <Input value={contract.location} onChange={(e) => setContract({ ...contract, location: e.target.value })} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">Payment Milestones</CardTitle>
            <Button size="sm" variant="outline" onClick={addRow}>
              <Plus className="mr-1 h-3 w-3" /> Add Milestone
            </Button>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="py-2 pr-3">Description</th>
                <th className="py-2 pr-3">Due Date</th>
                <th className="py-2 pr-3 text-right">Amount (₹)</th>
                <th className="py-2 pr-3 text-right">% Contract</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Payment Date</th>
                <th className="py-2 pr-3"></th>
              </tr>
            </thead>
            <tbody>
              {milestones.map((m) => (
                <tr key={m.id} className="border-b last:border-b-0">
                  <td className="py-2 pr-3">
                    <Input value={m.description} onChange={(e) => update(m.id, { description: e.target.value })} className="h-8" />
                  </td>
                  <td className="py-2 pr-3">
                    <Input type="date" value={m.dueDate} onChange={(e) => update(m.id, { dueDate: e.target.value })} className="h-8 w-36" />
                  </td>
                  <td className="py-2 pr-3 text-right">
                    <Input type="number" value={m.amount || ""} onChange={(e) => update(m.id, { amount: Number(e.target.value) || 0 })} className="h-8 w-36 text-right font-mono" />
                  </td>
                  <td className="py-2 pr-3 text-right font-mono text-xs text-muted-foreground">
                    {contractValue > 0 ? ((m.amount / contractValue) * 100).toFixed(1) : "0"}%
                  </td>
                  <td className="py-2 pr-3">
                    <Select value={m.status} onValueChange={(v: Milestone["status"]) => update(m.id, { status: v })}>
                      <SelectTrigger className="h-8 w-28"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="Paid">Paid</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="py-2 pr-3">
                    <Input type="date" value={m.paymentDate} onChange={(e) => update(m.id, { paymentDate: e.target.value })} className="h-8 w-36" disabled={m.status !== "Paid"} />
                  </td>
                  <td className="py-2 pr-3 text-right">
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => remove(m.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 grid gap-3 sm:grid-cols-3 border-t pt-4">
            <SummaryStat label="Total Contract Value" value={formatINR(contractValue)} />
            <SummaryStat label="Paid to Date" value={formatINR(paid)} tone="success" />
            <SummaryStat label="Outstanding" value={formatINR(outstanding)} tone="warn" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm font-medium">Documents</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Purchase Order", files: ["PO-HAL-2614-signed.pdf"] },
            { label: "Contract / SCC", files: ["Schuler-Contract-v3.pdf", "Annexure-A-Tech.pdf"] },
            { label: "Insurance", files: ["Marine-Insurance-Cert.pdf"] },
            { label: "Import Documents", files: ["BL-MAEU2261047.pdf", "Bill-of-Entry-78421.pdf"] },
          ].map((d) => (
            <UploadZone key={d.label} label={d.label} files={d.files} />
          ))}
        </CardContent>
      </Card>
    </>
  );
}

function UploadZone({ label, files }: { label: string; files: string[] }) {
  return (
    <div className="rounded-md border border-dashed bg-muted/20 p-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">{label}</p>
      <Button size="sm" variant="outline" className="w-full mb-2">
        <Upload className="mr-1.5 h-3 w-3" /> Upload
      </Button>
      <ul className="space-y-1">
        {files.map((f) => (
          <li key={f} className="truncate rounded bg-background px-2 py-1 text-[11px] font-mono">
            {f}
          </li>
        ))}
      </ul>
    </div>
  );
}

function SummaryStat({ label, value, tone }: { label: string; value: string; tone?: "success" | "warn" }) {
  return (
    <div className={cn(
      "rounded-md border p-3",
      tone === "success" && "border-emerald-500/40 bg-emerald-500/5",
      tone === "warn" && "border-amber-400/50 bg-amber-500/5",
    )}>
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={cn(
        "font-serif text-lg",
        tone === "success" && "text-emerald-700",
        tone === "warn" && "text-amber-700",
      )}>{value}</p>
    </div>
  );
}

// ── Shared bits ──────────────────────────────────────────────────────────────
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}

function Kpi({ label, value, tone }: { label: string; value: number | string; tone?: "accent" }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className={cn("font-serif text-2xl", tone === "accent" && "text-accent")}>{value}</p>
      </CardContent>
    </Card>
  );
}

// ── Gate 4 sign-off ──────────────────────────────────────────────────────────
function GateSignoff({
  suppliers, bids, confirmedVendorId,
}: { suppliers: Supplier[]; bids: Record<string, Bid>; confirmedVendorId: string | null }) {
  const approvedBudget = 985000000;
  const contractValue = confirmedVendorId ? bids[confirmedVendorId]?.finalPrice ?? 0 : 0;
  const checks = [
    { label: "At least 3 suppliers identified", ok: suppliers.length >= 3 },
    { label: "At least 2 bids received", ok: Object.values(bids).filter((b) => b.received).length >= 2 },
    { label: "Vendor confirmed on Evaluation Scorecard", ok: !!confirmedVendorId },
    { label: `Contract value ≤ approved budget (${formatINR(approvedBudget)})`, ok: contractValue > 0 && contractValue <= approvedBudget },
  ];
  const ready = checks.every((c) => c.ok);

  return (
    <Card className="border-amber-400/50 bg-amber-50/40">
      <CardHeader>
        <CardTitle className="text-sm font-medium inline-flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-amber-600" /> Gate 4 Sign-Off Readiness
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="grid gap-2 md:grid-cols-2">
          {checks.map((c) => (
            <li key={c.label} className="flex items-start gap-2 rounded-md border bg-background/60 p-2.5 text-sm">
              {c.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              )}
              <span className={c.ok ? "" : "text-muted-foreground"}>{c.label}</span>
            </li>
          ))}
        </ul>

        <div className="grid gap-3 md:grid-cols-2">
          <SignoffSlot role="Procurement Lead" name="V. Shah · DGM Sourcing" signed={false} />
          <SignoffSlot role="Finance Analyst" name="Pending assignment" signed={false} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
          <p className="text-xs text-muted-foreground inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            Requires dual sign-off from Procurement Lead and Finance Analyst.
          </p>
          <Button disabled={!ready}>Submit for Gate 4 Sign-Off</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function SignoffSlot({ role, name, signed }: { role: string; name: string; signed: boolean }) {
  return (
    <div className={cn(
      "flex items-center justify-between rounded-md border p-3",
      signed ? "border-emerald-500/40 bg-emerald-500/5" : "border-dashed bg-background/60",
    )}>
      <div>
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{role}</p>
        <p className="text-sm font-medium">{name}</p>
      </div>
      {signed ? (
        <Badge className="bg-emerald-600 text-white border-emerald-600">
          <CheckCircle2 className="mr-1 h-3 w-3" /> Signed
        </Badge>
      ) : (
        <Button size="sm" variant="outline">Sign Off</Button>
      )}
    </div>
  );
}