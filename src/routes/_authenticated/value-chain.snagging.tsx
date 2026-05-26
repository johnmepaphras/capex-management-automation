import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AlertOctagon,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileCheck2,
  FileUp,
  Info,
  Pencil,
  Plus,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { PageShell } from "@/components/shell/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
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

export const Route = createFileRoute("/_authenticated/value-chain/snagging")({
  component: Page,
});

const PROJECT = { name: "Wire Drawing Machine Upgrade — Halol Plant", id: "PCB-2026-047" };
const APPROVED_BUDGET = 142_500_000;

// ── Data ─────────────────────────────────────────────────────────────────────
type Severity = "Critical" | "Major" | "Minor";
type SnagStatus = "Open" | "In Progress" | "Rectified" | "Closed";

interface Snag {
  id: string;
  description: string;
  category: string;
  severity: Severity;
  responsible: string;
  assignedTo: string;
  targetDate: string;
  status: SnagStatus;
  openedOn: string;
  beforePhotos: number;
  afterPhotos: number;
}

const SNAGS_INIT: Snag[] = [
  { id: "SN-001", description: "Block #3 lube oil leak at gearbox seal", category: "Mechanical", severity: "Major", responsible: "Niehoff Endex", assignedTo: "M. Joshi", targetDate: "2026-09-30", status: "In Progress", openedOn: "2026-09-12", beforePhotos: 2, afterPhotos: 0 },
  { id: "SN-002", description: "MCC panel earth strap discontinuity", category: "Electrical", severity: "Critical", responsible: "L&T Electrical", assignedTo: "A. Verma", targetDate: "2026-09-26", status: "Open", openedOn: "2026-09-18", beforePhotos: 3, afterPhotos: 0 },
  { id: "SN-003", description: "Operator HMI flicker on Line 2", category: "Automation", severity: "Minor", responsible: "Siemens", assignedTo: "R. Iyer", targetDate: "2026-10-05", status: "Rectified", openedOn: "2026-09-08", beforePhotos: 1, afterPhotos: 1 },
  { id: "SN-004", description: "Floor epoxy crack near drawing bay", category: "Civil", severity: "Minor", responsible: "Halol Civil Contractor", assignedTo: "R. Pillai", targetDate: "2026-10-10", status: "Closed", openedOn: "2026-09-02", beforePhotos: 2, afterPhotos: 2 },
  { id: "SN-005", description: "Coolant overflow tray missing on Block #5", category: "Mechanical", severity: "Major", responsible: "Niehoff Endex", assignedTo: "M. Joshi", targetDate: "2026-09-29", status: "Rectified", openedOn: "2026-09-15", beforePhotos: 2, afterPhotos: 2 },
  { id: "SN-006", description: "Fire detector cabling incomplete in switchgear room", category: "HSE", severity: "Critical", responsible: "L&T Electrical", assignedTo: "A. Verma", targetDate: "2026-09-28", status: "In Progress", openedOn: "2026-09-19", beforePhotos: 2, afterPhotos: 0 },
  { id: "SN-007", description: "Cable tray labelling per as-built missing", category: "Documentation", severity: "Minor", responsible: "L&T Electrical", assignedTo: "A. Verma", targetDate: "2026-10-12", status: "Open", openedOn: "2026-09-20", beforePhotos: 0, afterPhotos: 0 },
  { id: "SN-008", description: "Bull-block #2 vibration above OEM threshold", category: "Mechanical", severity: "Major", responsible: "Niehoff Endex", assignedTo: "M. Joshi", targetDate: "2026-10-02", status: "Closed", openedOn: "2026-09-05", beforePhotos: 3, afterPhotos: 2 },
];

const CATEGORIES = ["Mechanical", "Electrical", "Civil", "Automation", "HSE", "Documentation"];
const RESPONSIBLES = ["Niehoff Endex", "Schuler India", "L&T Electrical", "Siemens", "Halol Civil Contractor", "Polycab In-house"];

// ── Handover docs ────────────────────────────────────────────────────────────
interface DocItem {
  id: string;
  label: string;
  status: "Required" | "Uploaded" | "Verified";
  fileName?: string;
  size?: string;
  uploadedOn?: string;
  uploadedBy?: string;
  verifiedBy?: string;
}

const DOCS_INIT: DocItem[] = [
  { id: "d1", label: "As-Built Drawings (Mech + Electrical)", status: "Uploaded", fileName: "as-built-rev3.pdf", size: "18.2 MB", uploadedOn: "2026-09-20", uploadedBy: "M. Joshi" },
  { id: "d2", label: "O&M Manuals (per OEM)", status: "Verified", fileName: "om-manuals-bundle.zip", size: "62.4 MB", uploadedOn: "2026-09-15", uploadedBy: "S. Kapoor", verifiedBy: "Operations Lead" },
  { id: "d3", label: "Warranty Certificates", status: "Uploaded", fileName: "warranties-pack.pdf", size: "3.1 MB", uploadedOn: "2026-09-21", uploadedBy: "S. Kapoor" },
  { id: "d4", label: "Test & Commissioning Reports", status: "Required" },
  { id: "d5", label: "Statutory Completion Certificates (Fire / Electrical)", status: "Required" },
  { id: "d6", label: "Insurance Transfer to Operations", status: "Uploaded", fileName: "insurance-transfer.pdf", size: "0.9 MB", uploadedOn: "2026-09-19", uploadedBy: "P. Shah" },
];

// ── Commissioning equipment ──────────────────────────────────────────────────
type TrialResult = "Successful" | "Successful with Observations" | "Failed" | "Pending";
interface Equipment {
  id: string;
  name: string;
  tempTag: string;
  commissioningStatus: "Completed" | "In Progress" | "Pending";
  commissioningDate: string;
  trialResult: TrialResult;
  performanceNotes: string;
  oemPresent: boolean;
  certificateUploaded: boolean;
  operationalReady: boolean;
  capitalisationDate: string;
}

const EQUIP_INIT: Equipment[] = [
  { id: "E1", name: "Schuler Robotic Drawing Line", tempTag: "TMP-WDM-01", commissioningStatus: "Completed", commissioningDate: "2026-09-18", trialResult: "Successful", performanceNotes: "Throughput 102% of design; energy 0.31 kWh/kg (target 0.34).", oemPresent: true, certificateUploaded: true, operationalReady: true, capitalisationDate: "2026-10-15" },
  { id: "E2", name: "Niehoff Bull-Block Cluster (×6)", tempTag: "TMP-WDM-02", commissioningStatus: "In Progress", commissioningDate: "2026-09-25", trialResult: "Successful with Observations", performanceNotes: "Block #3 vibration tracked under SN-001; output otherwise nominal.", oemPresent: true, certificateUploaded: false, operationalReady: false, capitalisationDate: "2026-10-22" },
  { id: "E3", name: "MCC Panel & 11 kV Switchgear", tempTag: "TMP-WDM-03", commissioningStatus: "Pending", commissioningDate: "", trialResult: "Pending", performanceNotes: "Awaiting closure of SN-002, SN-006 before energisation.", oemPresent: false, certificateUploaded: false, operationalReady: false, capitalisationDate: "" },
];

// ── Helpers ──────────────────────────────────────────────────────────────────
function sevPill(s: Severity) {
  const map: Record<Severity, string> = {
    Critical: "bg-red-100 text-red-800 border-red-200",
    Major: "bg-amber-100 text-amber-900 border-amber-200",
    Minor: "bg-muted text-muted-foreground border-border",
  };
  return map[s];
}
function statusPill(s: SnagStatus) {
  const map: Record<SnagStatus, string> = {
    Open: "bg-red-100 text-red-800 border-red-200",
    "In Progress": "bg-sky-100 text-sky-800 border-sky-200",
    Rectified: "bg-amber-100 text-amber-900 border-amber-200",
    Closed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  };
  return map[s];
}
function trialBadge(t: TrialResult) {
  const map: Record<TrialResult, string> = {
    Successful: "bg-emerald-100 text-emerald-800 border-emerald-200",
    "Successful with Observations": "bg-amber-100 text-amber-900 border-amber-200",
    Failed: "bg-red-100 text-red-800 border-red-200",
    Pending: "bg-muted text-muted-foreground border-border",
  };
  return map[t];
}
function daysOpen(openedOn: string) {
  return Math.max(0, Math.floor((Date.now() - new Date(openedOn).getTime()) / 86_400_000));
}

// ── Page ─────────────────────────────────────────────────────────────────────
function Page() {
  const [snags, setSnags] = useState<Snag[]>(SNAGS_INIT);
  const [docs, setDocs] = useState<DocItem[]>(DOCS_INIT);
  const [equip, setEquip] = useState<Equipment[]>(EQUIP_INIT);

  const blockerCounts = useMemo(() => {
    const critOpen = snags.filter((s) => s.severity === "Critical" && (s.status === "Open" || s.status === "In Progress")).length;
    const majOpen = snags.filter((s) => s.severity === "Major" && (s.status === "Open" || s.status === "In Progress")).length;
    return { critOpen, majOpen };
  }, [snags]);

  const totals = useMemo(() => ({
    total: snags.length,
    crit: snags.filter((s) => s.severity === "Critical").length,
    maj: snags.filter((s) => s.severity === "Major").length,
    min: snags.filter((s) => s.severity === "Minor").length,
    closed: snags.filter((s) => s.status === "Closed").length,
    open: snags.filter((s) => s.status !== "Closed").length,
  }), [snags]);

  const readiness = useMemo(() => {
    const snagPct = snags.length ? (snags.filter((s) => s.status === "Closed").length / snags.length) : 0;
    const docPct = docs.length ? (docs.filter((d) => d.status !== "Required").length / docs.length) : 0;
    const commPct = equip.length ? (equip.filter((e) => e.commissioningStatus === "Completed").length / equip.length) : 0;
    return Math.round(((snagPct + docPct + commPct) / 3) * 100);
  }, [snags, docs, equip]);

  const readinessTone = readiness >= 80 ? "text-emerald-700" : readiness >= 50 ? "text-amber-800" : "text-red-700";

  return (
    <PageShell
      title="Stage 6 — Closure & Handover"
      description={`${PROJECT.name}  ·  ${PROJECT.id}`}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="border-orange-300 bg-orange-100 text-orange-900 hover:bg-orange-100">Stage 6 — Closure & Handover</Badge>
          <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-900">Gate 5 Passed · Gate 6 Pending</Badge>
          <div className={cn("rounded-md border bg-card px-3 py-1 text-right", readinessTone)}>
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Closure Readiness</div>
            <div className="text-lg font-semibold leading-tight">{readiness}% Ready</div>
          </div>
        </div>
      }
    >
      {(blockerCounts.critOpen > 0 || blockerCounts.majOpen > 0) && (
        <Alert variant="destructive">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Gate 6 Blocked</AlertTitle>
          <AlertDescription>
            {blockerCounts.critOpen} Critical / {blockerCounts.majOpen} Major snag{(blockerCounts.critOpen + blockerCounts.majOpen) === 1 ? "" : "s"} require closure before handover can proceed.
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="snagging" className="mt-6">
        <TabsList>
          <TabsTrigger value="snagging">Snagging Register</TabsTrigger>
          <TabsTrigger value="handover">Handover Documentation</TabsTrigger>
          <TabsTrigger value="commissioning">Commissioning Log</TabsTrigger>
        </TabsList>

        <TabsContent value="snagging" className="space-y-4">
          <SnagSummary totals={totals} />
          <SnaggingModule snags={snags} setSnags={setSnags} />
        </TabsContent>

        <TabsContent value="handover" className="space-y-6">
          <HandoverModule docs={docs} setDocs={setDocs} snags={snags} />
        </TabsContent>

        <TabsContent value="commissioning" className="space-y-4">
          <CommissioningModule equip={equip} setEquip={setEquip} />
        </TabsContent>
      </Tabs>

      <Gate6SignOff
        snags={snags}
        docs={docs}
        equip={equip}
        blockerCounts={blockerCounts}
      />
    </PageShell>
  );
}

// ── Snag summary strip ───────────────────────────────────────────────────────
function SnagSummary({ totals }: { totals: { total: number; crit: number; maj: number; min: number; closed: number; open: number } }) {
  const chips: Array<[string, number, string]> = [
    ["Total", totals.total, "border-border bg-card"],
    ["Critical", totals.crit, "border-red-200 bg-red-50 text-red-800"],
    ["Major", totals.maj, "border-amber-200 bg-amber-50 text-amber-900"],
    ["Minor", totals.min, "border-border bg-muted/40"],
    ["Closed", totals.closed, "border-emerald-200 bg-emerald-50 text-emerald-800"],
    ["Open", totals.open, totals.open > 0 ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"],
  ];
  return (
    <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
      {chips.map(([k, v, cls]) => (
        <div key={k} className={cn("rounded-lg border px-3 py-2", cls)}>
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{k}</div>
          <div className="text-xl font-semibold leading-tight">{v}</div>
        </div>
      ))}
    </div>
  );
}

// ── Snagging module ──────────────────────────────────────────────────────────
function SnaggingModule({ snags, setSnags }: { snags: Snag[]; setSnags: React.Dispatch<React.SetStateAction<Snag[]>> }) {
  const [view, setView] = useState<"list" | "kanban">("list");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Snag | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  function startNew() {
    setEditing({
      id: `SN-${String(snags.length + 1).padStart(3, "0")}`,
      description: "",
      category: "Mechanical",
      severity: "Minor",
      responsible: RESPONSIBLES[0],
      assignedTo: "",
      targetDate: new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10),
      status: "Open",
      openedOn: new Date().toISOString().slice(0, 10),
      beforePhotos: 0,
      afterPhotos: 0,
    });
    setOpen(true);
  }

  function startEdit(s: Snag) {
    setEditing({ ...s });
    setOpen(true);
  }

  function save() {
    if (!editing) return;
    setSnags((prev) => {
      const exists = prev.some((p) => p.id === editing.id);
      return exists ? prev.map((p) => p.id === editing.id ? editing : p) : [...prev, editing];
    });
    setOpen(false);
    setEditing(null);
  }

  function setStatus(id: string, status: SnagStatus) {
    setSnags((prev) => prev.map((s) => s.id === id ? { ...s, status } : s));
  }

  function toggleSel(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function bulkStatus(status: SnagStatus) {
    if (selected.size === 0) return;
    setSnags((prev) => prev.map((s) => selected.has(s.id) ? { ...s, status } : s));
    setSelected(new Set());
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2">
          <CardTitle className="text-base">Snag Board</CardTitle>
          <div className="ml-2 inline-flex rounded-md border bg-muted p-0.5 text-xs">
            <button onClick={() => setView("list")} className={cn("rounded px-2 py-0.5", view === "list" && "bg-background shadow-sm")}>List</button>
            <button onClick={() => setView("kanban")} className={cn("rounded px-2 py-0.5", view === "kanban" && "bg-background shadow-sm")}>Kanban</button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {selected.size > 0 ? (
            <>
              <span className="text-xs text-muted-foreground">{selected.size} selected</span>
              <Select onValueChange={(v) => bulkStatus(v as SnagStatus)}>
                <SelectTrigger className="h-8 w-[150px]"><SelectValue placeholder="Bulk status…" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="In Progress">Mark In Progress</SelectItem>
                  <SelectItem value="Rectified">Mark Rectified</SelectItem>
                  <SelectItem value="Closed">Close</SelectItem>
                </SelectContent>
              </Select>
            </>
          ) : null}
          <Button size="sm" onClick={startNew}><Plus className="mr-1 h-4 w-4" />Add Snag</Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {view === "list" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-sm">
              <thead className="border-b bg-muted/40 text-[11px] uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="w-8 px-2 py-2" />
                  <th className="px-3 py-2 text-left">ID</th>
                  <th className="px-3 py-2 text-left">Description</th>
                  <th className="px-3 py-2 text-left">Category</th>
                  <th className="px-3 py-2 text-left">Severity</th>
                  <th className="px-3 py-2 text-left">Responsible</th>
                  <th className="px-3 py-2 text-left">Assigned</th>
                  <th className="px-3 py-2 text-left">Target</th>
                  <th className="px-3 py-2 text-left">Status</th>
                  <th className="px-3 py-2 text-right">Days</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {snags.map((s) => (
                  <tr key={s.id} className={cn("border-b border-border/40 last:border-0", s.severity === "Critical" && s.status !== "Closed" && "bg-red-50/40")}>
                    <td className="px-2 py-2"><Checkbox checked={selected.has(s.id)} onCheckedChange={() => toggleSel(s.id)} /></td>
                    <td className="px-3 py-2 font-medium">{s.id}</td>
                    <td className="px-3 py-2">{s.description}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{s.category}</td>
                    <td className="px-3 py-2"><span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", sevPill(s.severity))}>{s.severity}</span></td>
                    <td className="px-3 py-2 text-xs">{s.responsible}</td>
                    <td className="px-3 py-2 text-xs">{s.assignedTo}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{s.targetDate}</td>
                    <td className="px-3 py-2"><span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", statusPill(s.status))}>{s.status}</span></td>
                    <td className="px-3 py-2 text-right tabular-nums">{daysOpen(s.openedOn)}</td>
                    <td className="px-3 py-2">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => startEdit(s)}><Pencil className="h-3.5 w-3.5" /></Button>
                        {s.status !== "Closed" && <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setStatus(s.id, "Closed")}><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /></Button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <KanbanBoard snags={snags} onMove={setStatus} onEdit={startEdit} />
        )}
      </CardContent>

      <SnagSheet open={open} onOpenChange={setOpen} editing={editing} setEditing={setEditing} onSave={save} />
    </Card>
  );
}

function KanbanBoard({ snags, onMove, onEdit }: { snags: Snag[]; onMove: (id: string, status: SnagStatus) => void; onEdit: (s: Snag) => void }) {
  const cols: SnagStatus[] = ["Open", "In Progress", "Rectified", "Closed"];
  const [dragId, setDragId] = useState<string | null>(null);

  return (
    <div className="grid gap-3 p-3 md:grid-cols-4">
      {cols.map((c) => {
        const items = snags.filter((s) => s.status === c);
        return (
          <div
            key={c}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => { if (dragId) { onMove(dragId, c); setDragId(null); } }}
            className="rounded-lg border bg-muted/30 p-2"
          >
            <div className="mb-2 flex items-center justify-between px-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <span>{c}</span><span className="rounded bg-background px-1.5 py-0.5 tabular-nums">{items.length}</span>
            </div>
            <div className="space-y-2">
              {items.map((s) => (
                <div
                  key={s.id}
                  draggable
                  onDragStart={() => setDragId(s.id)}
                  onClick={() => onEdit(s)}
                  className={cn(
                    "cursor-grab rounded-md border bg-card p-2 text-xs shadow-sm active:cursor-grabbing",
                    s.severity === "Critical" && "border-l-4 border-l-red-500",
                  )}
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span className="font-medium">{s.id}</span>
                    <span className={cn("rounded-full border px-1.5 py-0.5 text-[9px] font-medium", sevPill(s.severity))}>{s.severity}</span>
                  </div>
                  <div className="mb-1.5 line-clamp-2">{s.description}</div>
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                    <span>{s.assignedTo}</span>
                    <span>{daysOpen(s.openedOn)}d</span>
                  </div>
                </div>
              ))}
              {items.length === 0 && <div className="px-1 py-3 text-center text-[11px] text-muted-foreground">No snags</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SnagSheet({
  open, onOpenChange, editing, setEditing, onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editing: Snag | null;
  setEditing: React.Dispatch<React.SetStateAction<Snag | null>>;
  onSave: () => void;
}) {
  if (!editing) return null;
  const photoMandatory = editing.severity === "Critical" || editing.severity === "Major";
  const photosOk = !photoMandatory || editing.beforePhotos > 0;
  const e = editing;
  const upd = (patch: Partial<Snag>) => setEditing({ ...e, ...patch });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>{e.id} — {e.description ? "Edit Snag" : "Add Snag"}</SheetTitle>
        </SheetHeader>
        <div className="mt-4 space-y-3 text-sm">
          <div className="space-y-1">
            <Label>Description</Label>
            <Textarea rows={2} value={e.description} onChange={(ev) => upd({ description: ev.target.value })} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Category</Label>
              <Select value={e.category} onValueChange={(v) => upd({ category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Severity</Label>
              <Select value={e.severity} onValueChange={(v) => upd({ severity: v as Severity })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Critical">Critical</SelectItem>
                  <SelectItem value="Major">Major</SelectItem>
                  <SelectItem value="Minor">Minor</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Responsible party</Label>
              <Select value={e.responsible} onValueChange={(v) => upd({ responsible: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{RESPONSIBLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Assigned to</Label>
              <Input value={e.assignedTo} onChange={(ev) => upd({ assignedTo: ev.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Target close date</Label>
              <Input type="date" value={e.targetDate} onChange={(ev) => upd({ targetDate: ev.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Status</Label>
              <Select value={e.status} onValueChange={(v) => upd({ status: v as SnagStatus })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Open">Open</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Rectified">Rectified</SelectItem>
                  <SelectItem value="Closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className={cn("rounded-md border p-3", photoMandatory && !photosOk ? "border-red-300 bg-red-50/50" : "border-border bg-muted/30")}>
            <div className="mb-2 flex items-center gap-2 text-xs font-medium">
              <Camera className="h-4 w-4" />
              Photo Evidence
              {photoMandatory ? <Badge variant="destructive" className="text-[9px]">Mandatory</Badge> : null}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <PhotoSlot label="Before" count={e.beforePhotos} onAdd={() => upd({ beforePhotos: e.beforePhotos + 1 })} />
              <PhotoSlot label="After" count={e.afterPhotos} onAdd={() => upd({ afterPhotos: e.afterPhotos + 1 })} disabled={e.status !== "Closed" && e.status !== "Rectified"} />
            </div>
            {e.status === "Closed" && e.beforePhotos > 0 && e.afterPhotos > 0 ? (
              <div className="mt-2 flex items-center gap-1 text-[11px] text-emerald-700">
                <CheckCircle2 className="h-3 w-3" /> Before/After pair available for audit
              </div>
            ) : null}
          </div>
        </div>
        <SheetFooter className="mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={onSave} disabled={!e.description || (photoMandatory && !photosOk)}>Save Snag</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function PhotoSlot({ label, count, onAdd, disabled }: { label: string; count: number; onAdd: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onAdd}
      disabled={disabled}
      className={cn(
        "flex h-20 flex-col items-center justify-center gap-1 rounded-md border border-dashed text-xs",
        disabled ? "opacity-50" : "hover:bg-muted/40",
      )}
    >
      <Camera className="h-4 w-4 text-muted-foreground" />
      <span>{label}</span>
      <span className="text-[10px] text-muted-foreground">{count} photo{count === 1 ? "" : "s"}</span>
    </button>
  );
}

// ── Handover module ──────────────────────────────────────────────────────────
function HandoverModule({ docs, setDocs, snags }: { docs: DocItem[]; setDocs: React.Dispatch<React.SetStateAction<DocItem[]>>; snags: Snag[] }) {
  const [handoverDate, setHandoverDate] = useState("2026-10-20");
  const [handoverTo, setHandoverTo] = useState("D. Nair (Operations Lead, Halol)");
  const [finalCost, setFinalCost] = useState(151_900_000);
  const [variance, setVariance] = useState("Customs delay on imported drive cards added ₹0.42 Cr; civil contingency partially absorbed.");
  const [retentionOn, setRetentionOn] = useState(true);
  const [retentionAmt, setRetentionAmt] = useState(7_595_000);
  const [retentionRelease, setRetentionRelease] = useState("2027-04-20");
  const [opsSigned, setOpsSigned] = useState(false);
  const [finSigned, setFinSigned] = useState(false);

  const varianceAmt = finalCost - APPROVED_BUDGET;
  const variancePct = (varianceAmt / APPROVED_BUDGET) * 100;
  const varianceBad = Math.abs(variancePct) > 5;
  const allCritMajorClosed = !snags.some((s) => (s.severity === "Critical" || s.severity === "Major") && s.status !== "Closed");

  function uploadDoc(id: string) {
    setDocs((prev) => prev.map((d) => d.id === id ? {
      ...d,
      status: "Uploaded",
      fileName: `${id}-${Date.now().toString(36)}.pdf`,
      size: `${(Math.random() * 8 + 1).toFixed(1)} MB`,
      uploadedOn: new Date().toISOString().slice(0, 10),
      uploadedBy: "Current User",
    } : d));
  }
  function verifyDoc(id: string, by: string) {
    setDocs((prev) => prev.map((d) => d.id === id ? { ...d, status: "Verified", verifiedBy: by } : d));
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* LEFT */}
      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Handover Details</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Handover date</Label>
                <Input type="date" value={handoverDate} onChange={(e) => setHandoverDate(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Handover to (Operations Lead)</Label>
                <Input value={handoverTo} onChange={(e) => setHandoverTo(e.target.value)} />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Final project cost (₹)</Label>
                <Input type="number" value={finalCost} onChange={(e) => setFinalCost(Number(e.target.value))} />
                <div className="text-[11px] text-muted-foreground">Approved budget: {formatINR(APPROVED_BUDGET)}</div>
              </div>
              <div className="space-y-1">
                <Label>Final cost variance</Label>
                <div className={cn(
                  "rounded-md border px-3 py-2 text-sm font-medium",
                  varianceAmt > 0 ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800",
                )}>
                  {varianceAmt >= 0 ? "+" : ""}{formatINR(varianceAmt)} ({variancePct.toFixed(1)}%)
                </div>
              </div>
            </div>
            {varianceBad ? (
              <div className="space-y-1">
                <Label>Cost variance explanation <span className="text-red-600">*</span></Label>
                <Textarea rows={2} value={variance} onChange={(e) => setVariance(e.target.value)} />
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Vendor Final Account</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Final settled amount (₹)</Label>
                <Input type="number" defaultValue={144_305_000} />
              </div>
              <div className="space-y-1">
                <Label>Settlement agreement</Label>
                <div className="rounded-md border border-dashed p-3 text-center text-xs text-muted-foreground">
                  <FileUp className="mx-auto mb-1 h-4 w-4" />Upload PDF
                </div>
              </div>
            </div>
            <div className="rounded-md border bg-muted/30 p-3">
              <div className="mb-2 flex items-center justify-between">
                <Label className="m-0">Retention Amount</Label>
                <Switch checked={retentionOn} onCheckedChange={setRetentionOn} />
              </div>
              {retentionOn ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Amount (₹)</Label>
                    <Input type="number" value={retentionAmt} onChange={(e) => setRetentionAmt(Number(e.target.value))} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Release date</Label>
                    <Input type="date" value={retentionRelease} onChange={(e) => setRetentionRelease(e.target.value)} />
                  </div>
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* RIGHT */}
      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Document Checklist</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {docs.map((d) => (
              <div key={d.id} className="rounded-md border p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{d.label}</div>
                    {d.fileName ? (
                      <div className="text-[11px] text-muted-foreground">{d.fileName} · {d.size} · {d.uploadedOn} by {d.uploadedBy}</div>
                    ) : (
                      <div className="text-[11px] text-muted-foreground">No file uploaded yet</div>
                    )}
                  </div>
                  <DocStatusChip status={d.status} />
                </div>
                <div className="mt-2 flex items-center gap-2">
                  {d.status === "Required" ? (
                    <Button size="sm" variant="outline" onClick={() => uploadDoc(d.id)}><FileUp className="mr-1 h-3.5 w-3.5" />Upload</Button>
                  ) : d.status === "Uploaded" ? (
                    <>
                      <Button size="sm" variant="outline" onClick={() => verifyDoc(d.id, "Finance Analyst")}>Verify (Finance)</Button>
                      <Button size="sm" variant="outline" onClick={() => verifyDoc(d.id, "Operations Lead")}>Verify (Ops)</Button>
                    </>
                  ) : (
                    <span className="text-[11px] text-emerald-700">Verified by {d.verifiedBy}</span>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">System-Generated Documents</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center justify-between rounded-md border p-3">
              <div className="flex items-center gap-3">
                <div className={cn("rounded-md p-2", allCritMajorClosed ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground")}>
                  <FileCheck2 className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-medium">Snag Closure Certificate</div>
                  <div className="text-[11px] text-muted-foreground">
                    {allCritMajorClosed ? (
                      <span className="inline-flex items-center gap-1"><Sparkles className="h-3 w-3" /> Auto-generated on {new Date().toISOString().slice(0, 10)}</span>
                    ) : (
                      "Will auto-generate once all Critical/Major snags are closed."
                    )}
                  </div>
                </div>
              </div>
              {allCritMajorClosed ? <Button size="sm" variant="outline">Download</Button> : <Badge variant="outline">Pending</Badge>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Handover Acceptance Sign-Off</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <SignSlot
              role="Operations Lead"
              name="D. Nair"
              statement="I accept this asset/project as complete and ready for operation."
              signed={opsSigned}
              onSign={() => setOpsSigned(true)}
            />
            <SignSlot
              role="Finance Analyst"
              name="P. Shah"
              statement="I confirm financial closure of project accounts."
              signed={finSigned}
              onSign={() => setFinSigned(true)}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DocStatusChip({ status }: { status: DocItem["status"] }) {
  const cls = status === "Verified" ? "border-emerald-200 bg-emerald-50 text-emerald-800"
            : status === "Uploaded" ? "border-sky-200 bg-sky-50 text-sky-800"
                                    : "border-red-200 bg-red-50 text-red-800";
  return <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", cls)}>{status}</span>;
}

function SignSlot({ role, name, statement, signed, onSign }: { role: string; name: string; statement: string; signed: boolean; onSign: () => void }) {
  return (
    <div className={cn("rounded-md border p-3", signed ? "border-emerald-200 bg-emerald-50/40" : "bg-muted/20")}>
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-medium">{name}</div>
          <div className="text-[11px] text-muted-foreground">{role}</div>
        </div>
        {signed ? (
          <div className="text-right">
            <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">Signed</Badge>
            <div className="mt-1 text-[10px] text-muted-foreground">{new Date().toLocaleString()}</div>
          </div>
        ) : (
          <Button size="sm" onClick={onSign}>Sign Off</Button>
        )}
      </div>
      <p className="mt-2 text-xs italic text-muted-foreground">"{statement}"</p>
    </div>
  );
}

// ── Commissioning module ─────────────────────────────────────────────────────
function CommissioningModule({ equip, setEquip }: { equip: Equipment[]; setEquip: React.Dispatch<React.SetStateAction<Equipment[]>> }) {
  const [openIds, setOpenIds] = useState<Set<string>>(new Set([equip[0]?.id]));
  function toggle(id: string) {
    setOpenIds((prev) => {
      const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n;
    });
  }
  function addEquip() {
    const id = `E${equip.length + 1}`;
    setEquip([...equip, {
      id, name: "New Equipment", tempTag: `TMP-WDM-0${equip.length + 1}`,
      commissioningStatus: "Pending", commissioningDate: "", trialResult: "Pending",
      performanceNotes: "", oemPresent: false, certificateUploaded: false,
      operationalReady: false, capitalisationDate: "",
    }]);
    setOpenIds((prev) => new Set([...prev, id]));
  }
  function patch(id: string, p: Partial<Equipment>) {
    setEquip((prev) => prev.map((e) => e.id === id ? { ...e, ...p } : e));
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between pb-3">
        <CardTitle className="text-base">Commissioning Records</CardTitle>
        <Button size="sm" onClick={addEquip}><Plus className="mr-1 h-4 w-4" />Add Equipment</Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {equip.map((e) => {
          const isOpen = openIds.has(e.id);
          const statusCls = e.commissioningStatus === "Completed" ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : e.commissioningStatus === "In Progress" ? "border-sky-200 bg-sky-50 text-sky-800"
                                                                    : "border-border bg-muted text-muted-foreground";
          return (
            <div key={e.id} className="overflow-hidden rounded-md border">
              <button onClick={() => toggle(e.id)} className="flex w-full items-center justify-between gap-3 bg-muted/30 p-3 text-left hover:bg-muted/50">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-muted-foreground">{e.id}</span>
                  <span className="font-medium">{e.name}</span>
                  <span className="text-xs text-muted-foreground">· {e.tempTag}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", statusCls)}>{e.commissioningStatus}</span>
                  {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </div>
              </button>
              {isOpen ? (
                <div className="space-y-4 p-4 text-sm">
                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="space-y-1">
                      <Label>Equipment name</Label>
                      <Input value={e.name} onChange={(ev) => patch(e.id, { name: ev.target.value })} />
                    </div>
                    <div className="space-y-1">
                      <Label>Temporary asset tag</Label>
                      <Input value={e.tempTag} onChange={(ev) => patch(e.id, { tempTag: ev.target.value })} />
                    </div>
                    <div className="space-y-1">
                      <Label>Commissioning date</Label>
                      <Input type="date" value={e.commissioningDate} onChange={(ev) => patch(e.id, { commissioningDate: ev.target.value })} />
                    </div>
                    <div className="space-y-1">
                      <Label>Commissioning status</Label>
                      <Select value={e.commissioningStatus} onValueChange={(v) => patch(e.id, { commissioningStatus: v as Equipment["commissioningStatus"] })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Pending">Pending</SelectItem>
                          <SelectItem value="In Progress">In Progress</SelectItem>
                          <SelectItem value="Completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1 md:col-span-2">
                      <Label>Trial run result</Label>
                      <div className="flex gap-2">
                        {(["Successful", "Successful with Observations", "Failed", "Pending"] as TrialResult[]).map((t) => (
                          <button
                            key={t}
                            onClick={() => patch(e.id, { trialResult: t })}
                            className={cn(
                              "rounded-full border px-3 py-1 text-xs",
                              e.trialResult === t ? trialBadge(t) + " ring-2 ring-offset-1 ring-current/30" : "border-border bg-muted/40 text-muted-foreground hover:bg-muted",
                            )}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label>Performance test results / notes</Label>
                    <Textarea rows={2} value={e.performanceNotes} onChange={(ev) => patch(e.id, { performanceNotes: ev.target.value })} />
                    <div className="rounded-md border border-dashed p-2 text-center text-[11px] text-muted-foreground">
                      <FileUp className="mx-auto mb-1 h-3.5 w-3.5" /> Attach performance test report (PDF / XLSX)
                    </div>
                  </div>

                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="rounded-md border p-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs">OEM Representative Present</Label>
                        <Switch checked={e.oemPresent} onCheckedChange={(v) => patch(e.id, { oemPresent: v })} />
                      </div>
                    </div>
                    <div className="rounded-md border p-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs">Commissioning Certificate</Label>
                        <Button size="sm" variant="outline" onClick={() => patch(e.id, { certificateUploaded: !e.certificateUploaded })}>
                          {e.certificateUploaded ? "Replace" : "Upload"}
                        </Button>
                      </div>
                      {e.certificateUploaded ? (
                        <div className="mt-1 flex items-center gap-1 text-[11px] text-emerald-700"><CheckCircle2 className="h-3 w-3" /> commissioning-cert.pdf</div>
                      ) : null}
                    </div>
                    <div className="rounded-md border p-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs">Operational Readiness</Label>
                        <Switch checked={e.operationalReady} onCheckedChange={(v) => patch(e.id, { operationalReady: v })} />
                      </div>
                      <div className="mt-1 text-[10px] text-muted-foreground">Operations Lead confirms ready for commercial use.</div>
                    </div>
                  </div>

                  <div className="rounded-md border border-amber-200 bg-amber-50/40 p-3">
                    <div className="flex items-center gap-2">
                      <Label className="m-0 text-xs font-medium text-amber-900">Ready-for-Capitalisation Date</Label>
                      <span className="group relative">
                        <Info className="h-3.5 w-3.5 text-amber-700" />
                        <span className="pointer-events-none absolute left-5 top-1/2 z-10 hidden w-64 -translate-y-1/2 rounded-md border bg-popover p-2 text-[11px] shadow-md group-hover:block">
                          Date the asset becomes available for use. Triggers SAP FI-AA capitalisation and starts the depreciation clock — accounting significance.
                        </span>
                      </span>
                    </div>
                    <Input type="date" className="mt-2 max-w-xs" value={e.capitalisationDate} onChange={(ev) => patch(e.id, { capitalisationDate: ev.target.value })} />
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

// ── Gate 6 sign-off ──────────────────────────────────────────────────────────
function Gate6SignOff({
  snags, docs, equip, blockerCounts,
}: {
  snags: Snag[]; docs: DocItem[]; equip: Equipment[];
  blockerCounts: { critOpen: number; majOpen: number };
}) {
  const allDocsUp = docs.every((d) => d.status !== "Required");
  const allEqCom = equip.every((e) => e.commissioningStatus === "Completed");
  const snagsOk = blockerCounts.critOpen === 0 && blockerCounts.majOpen === 0;
  const minorOpen = snags.filter((s) => s.severity === "Minor" && s.status !== "Closed").length;
  const checklist: Array<[string, boolean, string?]> = [
    ["All Critical & Major snags closed", snagsOk, snagsOk ? undefined : `${blockerCounts.critOpen + blockerCounts.majOpen} still open`],
    ["All handover documents uploaded", allDocsUp, allDocsUp ? undefined : `${docs.filter((d) => d.status === "Required").length} pending`],
    ["All equipment commissioned", allEqCom, allEqCom ? undefined : `${equip.filter((e) => e.commissioningStatus !== "Completed").length} pending`],
    ["Minor snags acknowledged", true, minorOpen > 0 ? `${minorOpen} carried to ops punch-list` : undefined],
  ];
  const allOk = checklist.every(([, ok]) => ok);

  const [headOps, setHeadOps] = useState(false);
  const [finance, setFinance] = useState(false);

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Gate 6 Sign-Off</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          {checklist.map(([label, ok, hint]) => (
            <div key={label} className="flex items-start gap-2 text-sm">
              {ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" /> : <X className="mt-0.5 h-4 w-4 text-red-600" />}
              <div className="flex-1">
                <div>{label}</div>
                {hint ? <div className="text-[11px] text-muted-foreground">{hint}</div> : null}
              </div>
            </div>
          ))}
          {!snagsOk ? (
            <div className="mt-2 flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-2 text-xs text-red-800">
              <AlertOctagon className="h-4 w-4" /> Hard block: Critical/Major snags must be closed before Gate 6 can be submitted.
            </div>
          ) : null}
        </div>

        <div className="space-y-3">
          <SignSlot role="Head of Operations" name="D. Nair" statement="Asset accepted for commercial operation." signed={headOps} onSign={() => allOk && setHeadOps(true)} />
          <SignSlot role="Finance Analyst" name="P. Shah" statement="Project accounts financially closed; ready for capitalisation." signed={finance} onSign={() => allOk && setFinance(true)} />
          <Button className="w-full" disabled={!allOk || !headOps || !finance}>
            Submit for Gate 6 Sign-Off
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
