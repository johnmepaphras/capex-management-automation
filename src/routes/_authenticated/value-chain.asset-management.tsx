import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  Download,
  AlertTriangle,
  Sparkles,
  Upload,
  FileText,
  Lock,
  ShieldCheck,
  Calendar,
  Wrench,
  ChevronDown,
  PartyPopper,
} from "lucide-react";
import { PageShell } from "@/components/shell/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { formatINR } from "@/lib/capex-calc";

export const Route = createFileRoute("/_authenticated/value-chain/asset-management")({
  component: Page,
});

const PROJECT_NAME = "Wire Drawing Machine Upgrade — Halol Plant";
const PROJECT_ID = "PCB-2026-047";
const APPROVED_BUDGET = 48_500_000;
const ACTUAL_SPEND = 47_120_000;

type AssetClass = "Plant & Machinery" | "Buildings" | "IT" | "Vehicles" | "Other";

interface ExcludedItem { id: string; item: string; amount: number; reason: string }
interface CapLine {
  id: string;
  costHead: string;
  amount: number;
  assetClass: AssetClass;
  capitalise: boolean;
  treatment?: "Revenue" | "Expense" | "Prepaid";
  notes?: string;
}
interface AssetRecord {
  id: string;
  code: string;
  name: string;
  assetClass: AssetClass;
  location: string;
  capitalisationDate: string;
  grossBlock: number;
  serial?: string;
  oem?: string;
  warrantyExpiry?: string;
  insuranceRenewal?: string;
  usefulLife: number;
  depMethod: "WDV" | "SLM";
  depRate: number;
}
interface MaintLog { id: string; assetId: string; date: string; activity: string; performedBy: string; notes?: string }
interface LifecycleEvent { id: string; assetId: string; type: string; date: string; detail: string }

function Page() {
  // Tab 1 — Sign-off
  const [declaration, setDeclaration] = useState(
    "All deliverables, performance guarantee tests, and acceptance criteria have been met. Project is ready for capitalisation in SAP FI-AA.",
  );
  const [putToUseDate, setPutToUseDate] = useState("2026-05-15");
  const [finalCapAmount, setFinalCapAmount] = useState(46_280_000);
  const [excluded, setExcluded] = useState<ExcludedItem[]>([
    { id: "e1", item: "Site mobilisation tea/snacks", amount: 120_000, reason: "Revenue expense per Ind AS 16" },
    { id: "e2", item: "Pre-feasibility study (FY25)", amount: 720_000, reason: "Expensed in earlier period" },
  ]);
  const [auditorNotes, setAuditorNotes] = useState("");
  const [cfoSigned, setCfoSigned] = useState(false);
  const [cfoModalOpen, setCfoModalOpen] = useState(false);

  const totalExcluded = excluded.reduce((s, e) => s + e.amount, 0);
  const netCap = finalCapAmount - totalExcluded;
  const variance = ACTUAL_SPEND - APPROVED_BUDGET;

  // Tab 2 — Capitalisation working
  const [cwipCode, setCwipCode] = useState("CWIP-HAL-WDM-12");
  const [cwipBalance, setCwipBalance] = useState(47_120_000);
  const [lines, setLines] = useState<CapLine[]>([
    { id: "l1", costHead: "Machine — Schuler Wire Drawing Unit", amount: 32_400_000, assetClass: "Plant & Machinery", capitalise: true },
    { id: "l2", costHead: "Civil foundation & structural work", amount: 4_850_000, assetClass: "Buildings", capitalise: true },
    { id: "l3", costHead: "Electrical & control panel", amount: 5_120_000, assetClass: "Plant & Machinery", capitalise: true },
    { id: "l4", costHead: "PLC / SCADA software licence", amount: 1_650_000, assetClass: "IT", capitalise: true },
    { id: "l5", costHead: "Commissioning spares (consumables)", amount: 380_000, assetClass: "Other", capitalise: false, treatment: "Expense", notes: "Per Ind AS 16 — not part of cost of asset" },
    { id: "l6", costHead: "Insurance premium (year 1)", amount: 460_000, assetClass: "Other", capitalise: false, treatment: "Prepaid", notes: "Amortised over policy period" },
    { id: "l7", costHead: "Trial run revenue offset", amount: -120_000, assetClass: "Other", capitalise: true, notes: "Net of trial production sales" },
    { id: "l8", costHead: "Borrowing cost (Ind AS 23)", amount: 1_580_000, assetClass: "Plant & Machinery", capitalise: true },
    { id: "l9", costHead: "FX revaluation (import LC)", amount: 800_000, assetClass: "Plant & Machinery", capitalise: true },
  ]);
  const [borrowingOn, setBorrowingOn] = useState(true);
  const [borrowingAmt, setBorrowingAmt] = useState(1_580_000);
  const [fxOn, setFxOn] = useState(true);
  const [fxAmt, setFxAmt] = useState(800_000);
  const [journalRef, setJournalRef] = useState("");
  const [financeSigned, setFinanceSigned] = useState(false);

  const capTotal = lines.filter((l) => l.capitalise).reduce((s, l) => s + l.amount, 0);
  const nonCapTotal = lines.filter((l) => !l.capitalise).reduce((s, l) => s + l.amount, 0);
  const grandTotal = capTotal + nonCapTotal;
  const reconOk = Math.abs(grandTotal - cwipBalance) < 1;

  // Tab 3 — CWIP reconciliation
  const [openingCWIP, setOpeningCWIP] = useState(0);
  const totalAdditions = cwipBalance;
  const totalCapitalised = capTotal;
  const closingCWIP = openingCWIP + totalAdditions - totalCapitalised;
  const [reconNotes, setReconNotes] = useState("");
  const [reconSigned, setReconSigned] = useState(false);
  const [billsOpen, setBillsOpen] = useState(false);

  // Tab 4 — Asset register
  const [assets, setAssets] = useState<AssetRecord[]>([
    {
      id: "a1", code: "HAL-WDM-12-001", name: "Schuler Wire Drawing Machine",
      assetClass: "Plant & Machinery", location: "Halol Plant — Bay 3",
      capitalisationDate: "2026-05-15", grossBlock: 33_180_000,
      serial: "SCH-2025-WDM-887", oem: "Schuler India",
      warrantyExpiry: "2028-05-15", insuranceRenewal: "2026-06-30",
      usefulLife: 15, depMethod: "WDV", depRate: 18.1,
    },
    {
      id: "a2", code: "HAL-WDM-12-002", name: "MCC & Control Panel — Bay 3",
      assetClass: "Plant & Machinery", location: "Halol Plant — Bay 3 Electrical Room",
      capitalisationDate: "2026-05-15", grossBlock: 5_120_000,
      serial: "ABB-MCC-44521", oem: "ABB India",
      warrantyExpiry: "2027-05-15", insuranceRenewal: "2026-06-30",
      usefulLife: 15, depMethod: "WDV", depRate: 18.1,
    },
    {
      id: "a3", code: "HAL-WDM-12-003", name: "Foundation & Civil Works",
      assetClass: "Buildings", location: "Halol Plant — Bay 3",
      capitalisationDate: "2026-05-15", grossBlock: 4_850_000,
      usefulLife: 30, depMethod: "SLM", depRate: 3.34,
    },
    {
      id: "a4", code: "HAL-WDM-12-004", name: "PLC / SCADA Software Licence",
      assetClass: "IT", location: "Halol Plant — Server Room",
      capitalisationDate: "2026-05-15", grossBlock: 1_650_000,
      usefulLife: 6, depMethod: "SLM", depRate: 16.67,
    },
  ]);
  const [assetSheetOpen, setAssetSheetOpen] = useState(false);
  const [assetDraft, setAssetDraft] = useState<Partial<AssetRecord>>({});

  // Tab 5 — Tracking
  const [maintLogs, setMaintLogs] = useState<MaintLog[]>([
    { id: "m1", assetId: "a1", date: "2026-06-01", activity: "Initial commissioning checks", performedBy: "Schuler FSE", notes: "All systems green." },
  ]);
  const [events, setEvents] = useState<LifecycleEvent[]>([]);
  const [eventDialog, setEventDialog] = useState<{ assetId: string; type: string } | null>(null);

  // Gate 7
  const allAssetsRegistered = assets.length >= 1;
  const depScheduleReady = assets.every((a) => a.depRate > 0);
  const maintScheduleReady = assets.length > 0;
  const gateChecks = [
    { label: "CWIP balance = ₹0", ok: closingCWIP === 0 && reconSigned },
    { label: "All assets registered in SAP", ok: allAssetsRegistered },
    { label: "Depreciation schedule generated", ok: depScheduleReady },
    { label: "Maintenance schedule set up", ok: maintScheduleReady },
    { label: "CFO sign-off completed (Tab 1)", ok: cfoSigned },
  ];
  const allChecksPass = gateChecks.every((c) => c.ok);
  const [closing, setClosing] = useState(false);
  const [closed, setClosed] = useState(false);

  return (
    <TooltipProvider delayDuration={150}>
      <PageShell
        title="Stage 7 — Asset Management"
        description={`${PROJECT_NAME} · ${PROJECT_ID}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="border-transparent bg-teal-700 text-white hover:bg-teal-700">
              Stage 7 — Asset Management
            </Badge>
            <Badge variant="outline" className="border-emerald-500/50 text-emerald-700 dark:text-emerald-400">
              Gate 6 Passed — Capitalisation in Progress
            </Badge>
            <Badge
              className={cn(
                "border-transparent",
                closed ? "bg-emerald-600 text-white" : "bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/40",
              )}
            >
              {closed ? "Project Status: Fully Closed" : "Project Status: Active → Closing"}
            </Badge>
          </div>
        }
      >
        {closed && (
          <Card className="border-emerald-500/50 bg-emerald-500/5">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-emerald-600 text-white">
                  <PartyPopper className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-serif text-lg">Project {PROJECT_ID} is now Fully Closed</p>
                  <p className="text-xs text-muted-foreground">
                    All records are locked and archived. The asset is now under live SAP FI-AA depreciation.
                  </p>
                </div>
              </div>
              <Button variant="outline" onClick={() => toast.success("Project Completion Summary downloaded")}>
                <Download className="mr-1.5 h-4 w-4" /> Project Completion Summary
              </Button>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="signoff" className="space-y-5">
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="signoff">Project Sign-Off</TabsTrigger>
            <TabsTrigger value="working">Capitalisation Working</TabsTrigger>
            <TabsTrigger value="recon">CWIP Reconciliation</TabsTrigger>
            <TabsTrigger value="register">Asset Register</TabsTrigger>
            <TabsTrigger value="tracking">Asset Tracking</TabsTrigger>
          </TabsList>

          {/* TAB 1 */}
          <TabsContent value="signoff" className="space-y-5">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="Approved Budget" value={formatINR(APPROVED_BUDGET)} />
              <Stat label="Actual Spend" value={formatINR(ACTUAL_SPEND)} />
              <Stat
                label="Variance"
                value={formatINR(variance)}
                tone={variance > 0 ? "red" : "green"}
              />
              <Stat label="Capitalisation Amount" value={formatINR(netCap)} tone="copper" />
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Formal Project Sign-Off</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-1.5">
                  <Label>Project Completion Declaration</Label>
                  <Textarea
                    rows={4}
                    value={declaration}
                    onChange={(e) => setDeclaration(e.target.value)}
                    disabled={cfoSigned}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <Label>Date Asset Put to Use</Label>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          This date determines when depreciation begins. Confirm with Finance before entering.
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <Input type="date" value={putToUseDate} onChange={(e) => setPutToUseDate(e.target.value)} disabled={cfoSigned} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Final Capitalisation Amount (₹)</Label>
                    <Input
                      type="number"
                      value={finalCapAmount}
                      onChange={(e) => setFinalCapAmount(Number(e.target.value))}
                      disabled={cfoSigned}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Items Excluded from Capitalisation</Label>
                    <Button
                      size="sm" variant="outline"
                      onClick={() => setExcluded((x) => [...x, { id: crypto.randomUUID(), item: "", amount: 0, reason: "" }])}
                      disabled={cfoSigned}
                    >
                      <Plus className="mr-1 h-3.5 w-3.5" /> Add row
                    </Button>
                  </div>
                  <div className="overflow-hidden rounded-md border">
                    <div className="grid grid-cols-12 gap-2 border-b bg-muted/40 px-3 py-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      <div className="col-span-5">Item</div>
                      <div className="col-span-2 text-right">Amount (₹)</div>
                      <div className="col-span-4">Reason</div>
                      <div className="col-span-1" />
                    </div>
                    {excluded.length === 0 && (
                      <div className="px-3 py-4 text-center text-xs text-muted-foreground">No exclusions.</div>
                    )}
                    {excluded.map((e) => (
                      <div key={e.id} className="grid grid-cols-12 gap-2 border-b px-3 py-2 last:border-0">
                        <Input
                          className="col-span-5 h-9"
                          value={e.item}
                          onChange={(ev) => setExcluded((x) => x.map((i) => i.id === e.id ? { ...i, item: ev.target.value } : i))}
                          disabled={cfoSigned}
                        />
                        <Input
                          type="number"
                          className="col-span-2 h-9 text-right tabular-nums"
                          value={e.amount}
                          onChange={(ev) => setExcluded((x) => x.map((i) => i.id === e.id ? { ...i, amount: Number(ev.target.value) } : i))}
                          disabled={cfoSigned}
                        />
                        <Input
                          className="col-span-4 h-9"
                          value={e.reason}
                          onChange={(ev) => setExcluded((x) => x.map((i) => i.id === e.id ? { ...i, reason: ev.target.value } : i))}
                          disabled={cfoSigned}
                        />
                        <Button
                          variant="ghost" size="icon"
                          className="col-span-1 h-9 w-9 justify-self-end text-muted-foreground hover:text-destructive"
                          onClick={() => setExcluded((x) => x.filter((i) => i.id !== e.id))}
                          disabled={cfoSigned}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border-2 border-amber-700/30 bg-amber-50/40 px-5 py-4 dark:bg-amber-950/20">
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Net Capitalisation Amount</div>
                  <div className="font-serif text-3xl tabular-nums text-amber-700 dark:text-amber-500">{formatINR(netCap)}</div>
                  <div className="text-xs text-muted-foreground">
                    = Final Cap {formatINR(finalCapAmount)} − Excluded {formatINR(totalExcluded)}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Statutory Auditor Notes (optional)</Label>
                  <Textarea rows={3} value={auditorNotes} onChange={(e) => setAuditorNotes(e.target.value)} disabled={cfoSigned} />
                  <UploadZone label="Attach auditor memo / supporting docs" />
                </div>

                <div className="flex items-center justify-between border-t pt-4">
                  {cfoSigned ? (
                    <Badge className="border-transparent bg-emerald-600 text-white">
                      <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> CFO Signed Off
                    </Badge>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Sign-off required from CFO before capitalisation can post to SAP.
                    </p>
                  )}
                  <Button
                    size="lg"
                    className="bg-teal-700 hover:bg-teal-800"
                    onClick={() => setCfoModalOpen(true)}
                    disabled={cfoSigned}
                  >
                    <ShieldCheck className="mr-1.5 h-4 w-4" /> CFO Sign-Off
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Dialog open={cfoModalOpen} onOpenChange={setCfoModalOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Confirm CFO Sign-Off</DialogTitle>
                  <DialogDescription>
                    You are about to formally sign off project {PROJECT_ID} for capitalisation.
                    This action cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setCfoModalOpen(false)}>Cancel</Button>
                  <Button
                    className="bg-teal-700 hover:bg-teal-800"
                    onClick={() => { setCfoSigned(true); setCfoModalOpen(false); toast.success("CFO sign-off recorded"); }}
                  >
                    Confirm Sign-Off
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* TAB 2 */}
          <TabsContent value="working" className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label>CWIP Account Code</Label>
                <Input value={cwipCode} onChange={(e) => setCwipCode(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Total CWIP Balance for Project (₹)</Label>
                <Input type="number" value={cwipBalance} onChange={(e) => setCwipBalance(Number(e.target.value))} />
                <p className="text-[11px] text-muted-foreground">Must reconcile to capitalisation working total below.</p>
              </div>
            </div>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-medium">Capitalisation Working</CardTitle>
                <Button size="sm" variant="outline" onClick={() => setLines((l) => [...l, { id: crypto.randomUUID(), costHead: "", amount: 0, assetClass: "Plant & Machinery", capitalise: true }])}>
                  <Plus className="mr-1 h-3.5 w-3.5" /> Add cost head
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="overflow-x-auto rounded-md border">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40 text-[10px] uppercase tracking-wider text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2 text-left font-medium">Cost Head</th>
                        <th className="px-3 py-2 text-right font-medium">Amount (₹)</th>
                        <th className="px-3 py-2 text-left font-medium">Asset Class</th>
                        <th className="px-3 py-2 text-center font-medium">Capitalise?</th>
                        <th className="px-3 py-2 text-left font-medium">If No: Treatment</th>
                        <th className="px-3 py-2 text-left font-medium">Notes</th>
                        <th className="px-3 py-2" />
                      </tr>
                    </thead>
                    <tbody>
                      {lines.map((l) => (
                        <tr key={l.id} className="border-t">
                          <td className="px-3 py-2">
                            <Input value={l.costHead} onChange={(e) => setLines((arr) => arr.map((x) => x.id === l.id ? { ...x, costHead: e.target.value } : x))} className="h-8" />
                          </td>
                          <td className="px-3 py-2">
                            <Input type="number" value={l.amount} onChange={(e) => setLines((arr) => arr.map((x) => x.id === l.id ? { ...x, amount: Number(e.target.value) } : x))} className="h-8 text-right tabular-nums" />
                          </td>
                          <td className="px-3 py-2">
                            <Select value={l.assetClass} onValueChange={(v) => setLines((arr) => arr.map((x) => x.id === l.id ? { ...x, assetClass: v as AssetClass } : x))}>
                              <SelectTrigger className="h-8 w-[170px]"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {(["Plant & Machinery","Buildings","IT","Vehicles","Other"] as AssetClass[]).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="px-3 py-2 text-center">
                            <Switch checked={l.capitalise} onCheckedChange={(v) => setLines((arr) => arr.map((x) => x.id === l.id ? { ...x, capitalise: v } : x))} />
                          </td>
                          <td className="px-3 py-2">
                            {!l.capitalise && (
                              <Select value={l.treatment ?? "Expense"} onValueChange={(v) => setLines((arr) => arr.map((x) => x.id === l.id ? { ...x, treatment: v as CapLine["treatment"] } : x))}>
                                <SelectTrigger className="h-8 w-[120px]"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Revenue">Revenue</SelectItem>
                                  <SelectItem value="Expense">Expense</SelectItem>
                                  <SelectItem value="Prepaid">Prepaid</SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                          </td>
                          <td className="px-3 py-2">
                            <Input value={l.notes ?? ""} onChange={(e) => setLines((arr) => arr.map((x) => x.id === l.id ? { ...x, notes: e.target.value } : x))} className="h-8" />
                          </td>
                          <td className="px-3 py-2 text-right">
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => setLines((arr) => arr.filter((x) => x.id !== l.id))}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-muted/30 text-sm font-medium">
                      <tr className="border-t">
                        <td className="px-3 py-2 text-right" colSpan={1}>Total Capitalisable</td>
                        <td className="px-3 py-2 text-right tabular-nums text-emerald-700">{formatINR(capTotal)}</td>
                        <td colSpan={5} />
                      </tr>
                      <tr>
                        <td className="px-3 py-2 text-right" colSpan={1}>Total Non-Capitalisable</td>
                        <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">{formatINR(nonCapTotal)}</td>
                        <td colSpan={5} />
                      </tr>
                      <tr className="border-t">
                        <td className="px-3 py-2 text-right">Grand Total</td>
                        <td className="px-3 py-2 text-right tabular-nums">{formatINR(grandTotal)}</td>
                        <td className="px-3 py-2" colSpan={5}>
                          {reconOk ? (
                            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700">
                              <CheckCircle2 className="h-4 w-4" /> Matches CWIP balance
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs text-rose-600">
                              <XCircle className="h-4 w-4" /> Off by {formatINR(grandTotal - cwipBalance)}
                            </span>
                          )}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-md border p-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Borrowing Costs Capitalised (Ind AS 23)</Label>
                      <Switch checked={borrowingOn} onCheckedChange={setBorrowingOn} />
                    </div>
                    {borrowingOn && (
                      <Input type="number" value={borrowingAmt} onChange={(e) => setBorrowingAmt(Number(e.target.value))} className="mt-2 text-right tabular-nums" />
                    )}
                    <p className="mt-1 text-[11px] text-muted-foreground">Eligible interest during construction period only.</p>
                  </div>
                  <div className="rounded-md border p-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">FX Impact (Import LC revaluation)</Label>
                      <Switch checked={fxOn} onCheckedChange={setFxOn} />
                    </div>
                    {fxOn && (
                      <Input type="number" value={fxAmt} onChange={(e) => setFxAmt(Number(e.target.value))} className="mt-2 text-right tabular-nums" />
                    )}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Capitalisation Journal Reference</Label>
                    <Input placeholder="Enter ERP voucher number after posting" value={journalRef} onChange={(e) => setJournalRef(e.target.value)} />
                  </div>
                  <div className="flex items-end justify-end">
                    {financeSigned ? (
                      <Badge className="border-transparent bg-emerald-600 text-white">
                        <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Finance Analyst Signed
                      </Badge>
                    ) : (
                      <Button onClick={() => { setFinanceSigned(true); toast.success("Finance Analyst sign-off recorded"); }} disabled={!reconOk || !journalRef}>
                        Finance Analyst Sign-Off
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 3 */}
          <TabsContent value="recon" className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">CWIP Reconciliation Statement</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mx-auto max-w-2xl">
                  <div className="space-y-2 rounded-lg border bg-muted/20 p-5 font-mono text-sm">
                    <ReconRow label="Opening CWIP Balance">
                      <Input
                        type="number" value={openingCWIP}
                        onChange={(e) => setOpeningCWIP(Number(e.target.value))}
                        className="h-8 w-44 text-right tabular-nums"
                      />
                    </ReconRow>
                    <ReconRow label="+ Total Additions (Stage 5 bills)">
                      <Collapsible open={billsOpen} onOpenChange={setBillsOpen}>
                        <div className="flex items-center justify-end gap-2">
                          <span className="tabular-nums">{formatINR(totalAdditions)}</span>
                          <CollapsibleTrigger asChild>
                            <Button variant="link" size="sm" className="h-auto p-0 text-xs">
                              View breakdown <ChevronDown className={cn("h-3 w-3 transition", billsOpen && "rotate-180")} />
                            </Button>
                          </CollapsibleTrigger>
                        </div>
                        <CollapsibleContent className="mt-2 space-y-1 rounded border bg-background p-3 text-xs text-muted-foreground">
                          <div className="flex justify-between"><span>BILL-001 · Schuler Mar invoice</span><span>{formatINR(16_200_000)}</span></div>
                          <div className="flex justify-between"><span>BILL-002 · Schuler Apr invoice</span><span>{formatINR(16_200_000)}</span></div>
                          <div className="flex justify-between"><span>BILL-003 · L&T civil works</span><span>{formatINR(4_850_000)}</span></div>
                          <div className="flex justify-between"><span>BILL-004 · ABB MCC panel</span><span>{formatINR(5_120_000)}</span></div>
                          <div className="flex justify-between"><span>BILL-005 · Siemens SCADA licence</span><span>{formatINR(1_650_000)}</span></div>
                          <div className="flex justify-between"><span>Other — consumables & insurance</span><span>{formatINR(840_000)}</span></div>
                          <div className="flex justify-between"><span>Borrowing cost + FX</span><span>{formatINR(2_260_000)}</span></div>
                        </CollapsibleContent>
                      </Collapsible>
                    </ReconRow>
                    <ReconRow label="− Total Capitalised (Tab 2)">
                      <span className="tabular-nums">{formatINR(totalCapitalised)}</span>
                    </ReconRow>
                    <div className="border-t pt-3">
                      <div className={cn(
                        "flex items-center justify-between rounded-md px-4 py-3",
                        closingCWIP === 0 ? "bg-emerald-500/15" : "bg-rose-500/15",
                      )}>
                        <span className="font-sans text-sm font-medium">= Closing CWIP Balance</span>
                        <span className={cn(
                          "font-serif text-2xl tabular-nums",
                          closingCWIP === 0 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400",
                        )}>
                          {formatINR(closingCWIP)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {closingCWIP !== 0 && (
                    <div className="mt-4 rounded-md border border-rose-500/40 bg-rose-500/10 p-4">
                      <p className="text-sm font-medium text-rose-700 dark:text-rose-400">
                        CWIP Unreconciled — Gate 7 is blocked until closing balance = ₹0
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Unreconciled amount: {formatINR(closingCWIP)}. Update Tab 2 working or add reconciliation notes below.
                      </p>
                      <Textarea
                        className="mt-3 bg-background"
                        placeholder="Reconciliation notes…"
                        rows={3}
                        value={reconNotes}
                        onChange={(e) => setReconNotes(e.target.value)}
                      />
                    </div>
                  )}

                  <div className="mt-5 flex items-center justify-between border-t pt-4">
                    <p className="text-xs text-muted-foreground">
                      {reconSigned ? `Signed off · ${new Date().toLocaleString("en-IN")}` : "Awaiting Finance Analyst sign-off"}
                    </p>
                    {reconSigned ? (
                      <Badge className="border-transparent bg-emerald-600 text-white">
                        <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Reconciliation Signed
                      </Badge>
                    ) : (
                      <Button onClick={() => { setReconSigned(true); toast.success("Reconciliation signed off"); }} disabled={closingCWIP !== 0}>
                        Finance Analyst Sign-Off
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-muted/30">
              <CardContent className="p-4 text-xs text-muted-foreground">
                <p className="mb-1 font-medium text-foreground">What is CWIP reconciliation?</p>
                Capital Work-in-Progress must be fully transferred to Fixed Assets. A zero closing balance confirms all project spend has been properly capitalised or expensed.
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 4 */}
          <TabsContent value="register" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-medium">Assets created from this project</h3>
                <p className="text-xs text-muted-foreground">{assets.length} asset records · auto-generated codes from SAP</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => toast.success("Asset register exported (XLSX)")}>
                  <Download className="mr-1.5 h-4 w-4" /> Export to XLSX
                </Button>
                <Button size="sm" onClick={() => { setAssetDraft({ assetClass: "Plant & Machinery", usefulLife: 15, depMethod: "WDV", depRate: 18.1, capitalisationDate: putToUseDate }); setAssetSheetOpen(true); }}>
                  <Plus className="mr-1.5 h-4 w-4" /> Add Asset
                </Button>
              </div>
            </div>

            <div className="grid gap-3">
              {assets.map((a) => (
                <AssetCard key={a.id} asset={a} />
              ))}
            </div>

            <Sheet open={assetSheetOpen} onOpenChange={setAssetSheetOpen}>
              <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
                <SheetHeader>
                  <SheetTitle>Add Asset</SheetTitle>
                  <SheetDescription>Asset Code is auto-generated on save.</SheetDescription>
                </SheetHeader>
                <div className="mt-5 space-y-4">
                  <FieldRow label="Asset Name"><Input value={assetDraft.name ?? ""} onChange={(e) => setAssetDraft({ ...assetDraft, name: e.target.value })} /></FieldRow>
                  <FieldRow label="Asset Class">
                    <Select value={assetDraft.assetClass} onValueChange={(v) => setAssetDraft({ ...assetDraft, assetClass: v as AssetClass })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {(["Plant & Machinery","Buildings","IT","Vehicles","Other"] as AssetClass[]).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </FieldRow>
                  <FieldRow label="Location / Plant"><Input value={assetDraft.location ?? ""} onChange={(e) => setAssetDraft({ ...assetDraft, location: e.target.value })} /></FieldRow>
                  <div className="grid grid-cols-2 gap-3">
                    <FieldRow label="Capitalisation Date"><Input type="date" value={assetDraft.capitalisationDate ?? ""} onChange={(e) => setAssetDraft({ ...assetDraft, capitalisationDate: e.target.value })} /></FieldRow>
                    <FieldRow label="Gross Block (₹)"><Input type="number" value={assetDraft.grossBlock ?? 0} onChange={(e) => setAssetDraft({ ...assetDraft, grossBlock: Number(e.target.value) })} /></FieldRow>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <FieldRow label="Serial No."><Input value={assetDraft.serial ?? ""} onChange={(e) => setAssetDraft({ ...assetDraft, serial: e.target.value })} /></FieldRow>
                    <FieldRow label="OEM / Vendor"><Input value={assetDraft.oem ?? ""} onChange={(e) => setAssetDraft({ ...assetDraft, oem: e.target.value })} /></FieldRow>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <FieldRow label="Warranty Expiry"><Input type="date" value={assetDraft.warrantyExpiry ?? ""} onChange={(e) => setAssetDraft({ ...assetDraft, warrantyExpiry: e.target.value })} /></FieldRow>
                    <FieldRow label="Insurance Renewal"><Input type="date" value={assetDraft.insuranceRenewal ?? ""} onChange={(e) => setAssetDraft({ ...assetDraft, insuranceRenewal: e.target.value })} /></FieldRow>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <FieldRow label="Useful Life (yr)"><Input type="number" value={assetDraft.usefulLife ?? 15} onChange={(e) => setAssetDraft({ ...assetDraft, usefulLife: Number(e.target.value) })} /></FieldRow>
                    <FieldRow label="Dep. Method">
                      <Select value={assetDraft.depMethod ?? "WDV"} onValueChange={(v) => setAssetDraft({ ...assetDraft, depMethod: v as "WDV" | "SLM" })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="WDV">WDV</SelectItem>
                          <SelectItem value="SLM">SLM</SelectItem>
                        </SelectContent>
                      </Select>
                    </FieldRow>
                    <FieldRow label="Rate %"><Input type="number" step="0.01" value={assetDraft.depRate ?? 0} onChange={(e) => setAssetDraft({ ...assetDraft, depRate: Number(e.target.value) })} /></FieldRow>
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => {
                      if (!assetDraft.name) return toast.error("Asset name required");
                      const id = crypto.randomUUID();
                      const code = `HAL-WDM-12-${String(assets.length + 1).padStart(3, "0")}`;
                      setAssets((a) => [...a, {
                        id, code, name: assetDraft.name!,
                        assetClass: (assetDraft.assetClass ?? "Plant & Machinery") as AssetClass,
                        location: assetDraft.location ?? "",
                        capitalisationDate: assetDraft.capitalisationDate ?? putToUseDate,
                        grossBlock: assetDraft.grossBlock ?? 0,
                        serial: assetDraft.serial, oem: assetDraft.oem,
                        warrantyExpiry: assetDraft.warrantyExpiry, insuranceRenewal: assetDraft.insuranceRenewal,
                        usefulLife: assetDraft.usefulLife ?? 15,
                        depMethod: (assetDraft.depMethod ?? "WDV") as "WDV" | "SLM",
                        depRate: assetDraft.depRate ?? 18.1,
                      }]);
                      toast.success(`Asset ${code} added`);
                      setAssetSheetOpen(false);
                    }}
                  >
                    Save Asset
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </TabsContent>

          {/* TAB 5 */}
          <TabsContent value="tracking" className="space-y-4">
            <Accordion type="multiple" defaultValue={[assets[0]?.id ?? ""]}>
              {assets.map((a) => (
                <AccordionItem key={a.id} value={a.id} className="rounded-lg border bg-card px-4">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex flex-1 items-center justify-between gap-3 pr-4">
                      <div className="flex items-center gap-3 text-left">
                        <span className="font-mono text-sm text-amber-700 dark:text-amber-500">{a.code}</span>
                        <span className="text-sm font-medium">{a.name}</span>
                      </div>
                      <AlertChips asset={a} />
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <AssetTracking
                      asset={a}
                      logs={maintLogs.filter((l) => l.assetId === a.id)}
                      events={events.filter((e) => e.assetId === a.id)}
                      addLog={(log) => setMaintLogs((arr) => [...arr, { ...log, id: crypto.randomUUID(), assetId: a.id }])}
                      openEvent={(type) => setEventDialog({ assetId: a.id, type })}
                    />
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            <Dialog open={!!eventDialog} onOpenChange={(o) => !o && setEventDialog(null)}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{eventDialog?.type}</DialogTitle>
                  <DialogDescription>Record a lifecycle event for this asset.</DialogDescription>
                </DialogHeader>
                <EventForm
                  onSubmit={(detail) => {
                    if (!eventDialog) return;
                    setEvents((e) => [...e, {
                      id: crypto.randomUUID(), assetId: eventDialog.assetId,
                      type: eventDialog.type, date: new Date().toISOString().slice(0, 10), detail,
                    }]);
                    toast.success(`${eventDialog.type} logged`);
                    setEventDialog(null);
                  }}
                />
              </DialogContent>
            </Dialog>
          </TabsContent>
        </Tabs>

        {/* GATE 7 */}
        <Card className="border-teal-700/30">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Gate 7 Sign-Off — Final Closure</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2 md:grid-cols-2">
              {gateChecks.map((c) => (
                <div key={c.label} className={cn(
                  "flex items-center justify-between rounded-md border px-3 py-2 text-sm",
                  c.ok ? "border-emerald-500/40 bg-emerald-500/5" : "border-rose-500/30 bg-rose-500/5",
                )}>
                  <span>{c.label}</span>
                  {c.ok ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <XCircle className="h-4 w-4 text-rose-500" />}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              <p className="text-xs text-muted-foreground">
                All five checks must pass before closing project {PROJECT_ID}.
              </p>
              <Button
                size="lg"
                className="bg-teal-700 hover:bg-teal-800"
                disabled={!allChecksPass || closed}
                onClick={() => setClosing(true)}
              >
                {closed ? <><Lock className="mr-1.5 h-4 w-4" /> Closed</> : "Close Project"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Dialog open={closing} onOpenChange={setClosing}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Permanently close project?</DialogTitle>
              <DialogDescription>
                This will permanently close and archive project {PROJECT_ID}. All records will be locked. This cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setClosing(false)}>Cancel</Button>
              <Button
                className="bg-teal-700 hover:bg-teal-800"
                onClick={() => {
                  setClosed(true); setClosing(false);
                  toast.success("Project Fully Closed", { description: `${PROJECT_ID} archived. Asset live in SAP FI-AA.` });
                }}
              >
                <Sparkles className="mr-1.5 h-4 w-4" /> Confirm & Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageShell>
    </TooltipProvider>
  );
}

// ---------- helpers ----------

function Stat({ label, value, tone }: { label: string; value: string; tone?: "red" | "green" | "copper" }) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={cn(
        "mt-1 font-serif text-xl tabular-nums",
        tone === "red" && "text-rose-600",
        tone === "green" && "text-emerald-700",
        tone === "copper" && "text-amber-700 dark:text-amber-500",
      )}>{value}</div>
    </div>
  );
}

function ReconRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className="font-sans text-sm text-muted-foreground">{label}</span>
      <div className="text-right">{children}</div>
    </div>
  );
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}

function UploadZone({ label }: { label: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed bg-muted/20 px-4 py-4 text-xs text-muted-foreground hover:bg-muted/40">
      <Upload className="h-4 w-4" /> {label}
      <input type="file" className="hidden" />
    </label>
  );
}

function AssetCard({ asset }: { asset: AssetRecord }) {
  const [open, setOpen] = useState(false);
  const monthsSinceCap = useMemo(() => {
    const d = new Date(asset.capitalisationDate);
    return Math.max(0, (new Date().getFullYear() - d.getFullYear()) * 12 + (new Date().getMonth() - d.getMonth()));
  }, [asset.capitalisationDate]);
  const annualDep = asset.depMethod === "SLM"
    ? asset.grossBlock * (asset.depRate / 100)
    : asset.grossBlock * (asset.depRate / 100);
  const accDep = Math.min(asset.grossBlock, (annualDep / 12) * monthsSinceCap);
  const nbv = asset.grossBlock - accDep;

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="font-mono text-lg text-amber-700 dark:text-amber-500">{asset.code}</div>
            <div className="text-sm font-medium">{asset.name}</div>
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
              <span>{asset.assetClass}</span>
              <span>· {asset.location}</span>
              <span>· Cap. {asset.capitalisationDate}</span>
              <span>· Gross {formatINR(asset.grossBlock)}</span>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => setOpen((o) => !o)}>
            {open ? "Hide details" : "View details"}
          </Button>
        </div>

        {open && (
          <div className="mt-4 space-y-3 border-t pt-4">
            <div className="grid gap-3 text-xs md:grid-cols-2">
              <KV k="Serial No." v={asset.serial ?? "—"} />
              <KV k="OEM / Vendor" v={asset.oem ?? "—"} />
              <KV k="Warranty Expiry" v={asset.warrantyExpiry ?? "—"} />
              <KV k="Insurance Renewal" v={asset.insuranceRenewal ?? "—"} />
              <KV k="Useful Life" v={`${asset.usefulLife} years`} />
              <KV k="Depreciation" v={`${asset.depMethod} @ ${asset.depRate}%`} />
            </div>

            <div className="overflow-hidden rounded-md border">
              <table className="w-full text-xs">
                <thead className="bg-muted/40 text-[10px] uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-3 py-1.5 text-left font-medium">Method</th>
                    <th className="px-3 py-1.5 text-right font-medium">Rate %</th>
                    <th className="px-3 py-1.5 text-right font-medium">Annual Dep.</th>
                    <th className="px-3 py-1.5 text-right font-medium">Accumulated Dep.</th>
                    <th className="px-3 py-1.5 text-right font-medium">Net Book Value</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t">
                    <td className="px-3 py-2">{asset.depMethod}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{asset.depRate.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatINR(annualDep)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatINR(accDep)}</td>
                    <td className="px-3 py-2 text-right tabular-nums font-medium">{formatINR(nbv)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="gap-1"><FileText className="h-3 w-3" /> Warranty cert (Stage 6)</Badge>
              <Badge variant="outline" className="gap-1"><FileText className="h-3 w-3" /> Vendor profile (Stage 4)</Badge>
              <Badge variant="outline" className="gap-1"><FileText className="h-3 w-3" /> PO / Contract</Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function KV({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between rounded border bg-muted/20 px-3 py-1.5">
      <span className="text-muted-foreground">{k}</span>
      <span className="font-medium">{v}</span>
    </div>
  );
}

function daysUntil(dateStr?: string): number | null {
  if (!dateStr) return null;
  return Math.round((new Date(dateStr).getTime() - Date.now()) / 86_400_000);
}

function AlertChips({ asset }: { asset: AssetRecord }) {
  const ins = daysUntil(asset.insuranceRenewal);
  const war = daysUntil(asset.warrantyExpiry);
  return (
    <div className="flex gap-1.5">
      {ins !== null && ins < 30 && (
        <Badge className="border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400">Insurance in {ins}d</Badge>
      )}
      {war !== null && war < 60 && (
        <Badge className="border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400">Warranty in {war}d</Badge>
      )}
    </div>
  );
}

function AssetTracking({
  asset, logs, events, addLog, openEvent,
}: {
  asset: AssetRecord;
  logs: MaintLog[];
  events: LifecycleEvent[];
  addLog: (log: { date: string; activity: string; performedBy: string; notes?: string }) => void;
  openEvent: (type: string) => void;
}) {
  const [freq, setFreq] = useState("Quarterly");
  const [lastMaint, setLastMaint] = useState(logs[0]?.date ?? asset.capitalisationDate);
  const [amc, setAmc] = useState(true);
  const [logDraft, setLogDraft] = useState({ date: new Date().toISOString().slice(0, 10), activity: "", performedBy: "", notes: "" });

  const nextDue = useMemo(() => {
    const d = new Date(lastMaint);
    const add = freq === "Monthly" ? 1 : freq === "Quarterly" ? 3 : freq === "Half-yearly" ? 6 : 12;
    d.setMonth(d.getMonth() + add);
    return d;
  }, [lastMaint, freq]);
  const overdue = nextDue.getTime() < Date.now();

  // Performance
  const [actualSavings, setActualSavings] = useState(8_400_000);
  const [util, setUtil] = useState(82);
  const [downtime, setDowntime] = useState(36);
  const projectedROI = 18.4;
  const actualROI = useMemo(() => {
    const monthsSince = Math.max(1, Math.round((Date.now() - new Date(asset.capitalisationDate).getTime()) / (1000 * 60 * 60 * 24 * 30)));
    const annualised = actualSavings * (12 / monthsSince);
    return (annualised / asset.grossBlock) * 100;
  }, [actualSavings, asset.grossBlock, asset.capitalisationDate]);
  const delta = actualROI - projectedROI;

  return (
    <div className="grid gap-4 py-3 lg:grid-cols-2">
      {/* Maintenance */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1.5">
            <Wrench className="h-3.5 w-3.5" /> Preventive Maintenance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <Label className="text-xs">Frequency</Label>
              <Select value={freq} onValueChange={setFreq}>
                <SelectTrigger className="h-8"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Monthly">Monthly</SelectItem>
                  <SelectItem value="Quarterly">Quarterly</SelectItem>
                  <SelectItem value="Half-yearly">Half-yearly</SelectItem>
                  <SelectItem value="Annual">Annual</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Last Maintenance</Label>
              <Input type="date" className="h-8" value={lastMaint} onChange={(e) => setLastMaint(e.target.value)} />
            </div>
          </div>
          <div className={cn(
            "flex items-center justify-between rounded-md border px-3 py-2 text-sm",
            overdue ? "border-rose-500/40 bg-rose-500/10 text-rose-600" : "bg-muted/30",
          )}>
            <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" /> Next Due</span>
            <span className="font-medium tabular-nums">{nextDue.toISOString().slice(0, 10)}</span>
          </div>
          <div className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
            <span>AMC Active</span>
            <div className="flex items-center gap-2">
              <Switch checked={amc} onCheckedChange={setAmc} />
              <Button variant="outline" size="sm"><Upload className="mr-1 h-3.5 w-3.5" /> AMC doc</Button>
            </div>
          </div>

          <div className="rounded-md border p-2 space-y-2">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Log Maintenance</div>
            <div className="grid grid-cols-2 gap-2">
              <Input type="date" className="h-8" value={logDraft.date} onChange={(e) => setLogDraft({ ...logDraft, date: e.target.value })} />
              <Input className="h-8" placeholder="Performed by" value={logDraft.performedBy} onChange={(e) => setLogDraft({ ...logDraft, performedBy: e.target.value })} />
            </div>
            <Input className="h-8" placeholder="Activity" value={logDraft.activity} onChange={(e) => setLogDraft({ ...logDraft, activity: e.target.value })} />
            <Input className="h-8" placeholder="Notes" value={logDraft.notes} onChange={(e) => setLogDraft({ ...logDraft, notes: e.target.value })} />
            <Button
              size="sm" className="w-full"
              onClick={() => {
                if (!logDraft.activity) return toast.error("Activity required");
                addLog(logDraft);
                setLastMaint(logDraft.date);
                setLogDraft({ date: new Date().toISOString().slice(0, 10), activity: "", performedBy: "", notes: "" });
              }}
            >Log Maintenance</Button>
          </div>

          {logs.length > 0 && (
            <div className="rounded-md border">
              <div className="border-b bg-muted/40 px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Maintenance Log
              </div>
              <div className="max-h-44 overflow-y-auto">
                {logs.map((l) => (
                  <div key={l.id} className="grid grid-cols-12 gap-2 border-t px-3 py-1.5 text-xs">
                    <span className="col-span-3 tabular-nums">{l.date}</span>
                    <span className="col-span-5">{l.activity}</span>
                    <span className="col-span-2 text-muted-foreground">{l.performedBy}</span>
                    <span className="col-span-2 text-muted-foreground">{l.notes}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Performance + lifecycle */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">Performance Tracking</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            <FieldRow label="Actual Savings (₹)"><Input type="number" className="h-8" value={actualSavings} onChange={(e) => setActualSavings(Number(e.target.value))} /></FieldRow>
            <FieldRow label="Utilisation %"><Input type="number" className="h-8" value={util} onChange={(e) => setUtil(Number(e.target.value))} /></FieldRow>
            <FieldRow label="Downtime (hr)"><Input type="number" className="h-8" value={downtime} onChange={(e) => setDowntime(Number(e.target.value))} /></FieldRow>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-md border bg-muted/20 p-3">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Post-Impl. ROI</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-xs text-muted-foreground line-through">Projected {projectedROI}%</span>
                <span className="font-serif text-xl tabular-nums">{actualROI.toFixed(1)}%</span>
              </div>
              <div className={cn("text-xs", delta >= 0 ? "text-emerald-700" : "text-rose-600")}>
                {delta >= 0 ? "▲" : "▼"} {Math.abs(delta).toFixed(1)} pp
              </div>
            </div>
            <div className="rounded-md border bg-muted/20 p-3">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Net Book Value</div>
              <div className="mt-1 font-serif text-xl tabular-nums">
                {formatINR(asset.grossBlock * 0.92)}
              </div>
              <div className="text-xs text-muted-foreground">Live from depreciation schedule</div>
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-muted-foreground">Utilisation vs Capacity</span>
              <span className="tabular-nums">{util}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full", util >= 75 ? "bg-emerald-500" : util >= 50 ? "bg-amber-500" : "bg-rose-500")}
                style={{ width: `${Math.min(100, util)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">Lifecycle Events</div>
            <div className="flex flex-wrap gap-1.5">
              {["Disposal", "Transfer", "Impairment Review", "Insurance Renewal", "Warranty Claim"].map((t) => (
                <Button key={t} variant="outline" size="sm" className="h-7 text-xs" onClick={() => openEvent(t)}>{t}</Button>
              ))}
            </div>

            {events.length > 0 && (
              <div className="mt-2 space-y-1">
                {events.map((e) => (
                  <div key={e.id} className="flex items-center justify-between rounded border bg-muted/20 px-2 py-1.5 text-xs">
                    <span><Badge variant="outline" className="mr-2">{e.type}</Badge>{e.detail}</span>
                    <span className="tabular-nums text-muted-foreground">{e.date}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function EventForm({ onSubmit }: { onSubmit: (detail: string) => void }) {
  const [detail, setDetail] = useState("");
  return (
    <div className="space-y-3">
      <Textarea placeholder="Event details, reference numbers, approvals…" rows={4} value={detail} onChange={(e) => setDetail(e.target.value)} />
      <UploadZone label="Attach supporting documents" />
      <DialogFooter>
        <Button onClick={() => onSubmit(detail || "Logged")} className="w-full">Log Event</Button>
      </DialogFooter>
    </div>
  );
}