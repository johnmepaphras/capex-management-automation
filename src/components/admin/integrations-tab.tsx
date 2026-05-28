import { useState } from "react";
import {
  CheckCircle2,
  RefreshCw,
  Plug,
  Settings2,
  Database,
  ShieldCheck,
  Activity,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

type IntegrationStatus = "Connected" | "Disconnected" | "Error";

interface Integration {
  id: string;
  name: string;
  vendor: string;
  category: "ERP" | "Treasury" | "DMS" | "Identity";
  status: IntegrationStatus;
  endpoint: string;
  lastSync: string;
  syncedObjects: string;
  icon: typeof Database;
}

const INTEGRATIONS: Integration[] = [
  {
    id: "sap-s4",
    name: "SAP S/4HANA",
    vendor: "SAP SE",
    category: "ERP",
    status: "Connected",
    endpoint: "https://s4hana.polycab.internal/sap/opu/odata/sap",
    lastSync: "Today · 09:42 IST",
    syncedObjects: "POs · GRNs · Vendor Master · Cost Centers",
    icon: Database,
  },
  {
    id: "ariba",
    name: "SAP Ariba",
    vendor: "SAP SE",
    category: "ERP",
    status: "Connected",
    endpoint: "https://api.ariba.com/v2/prod",
    lastSync: "Today · 08:15 IST",
    syncedObjects: "RFQs · Sourcing Awards",
    icon: Plug,
  },
  {
    id: "kyriba",
    name: "Kyriba Treasury",
    vendor: "Kyriba",
    category: "Treasury",
    status: "Connected",
    endpoint: "https://api.kyriba.com/v1",
    lastSync: "Yesterday · 22:00 IST",
    syncedObjects: "FX rates · Payment runs",
    icon: Activity,
  },
  {
    id: "sharepoint",
    name: "SharePoint DMS",
    vendor: "Microsoft",
    category: "DMS",
    status: "Disconnected",
    endpoint: "https://polycab.sharepoint.com/sites/capex",
    lastSync: "—",
    syncedObjects: "Contract documents",
    icon: ShieldCheck,
  },
];

const STATUS_CLASSES: Record<IntegrationStatus, string> = {
  Connected: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Disconnected: "border-muted-foreground/30 bg-muted text-muted-foreground",
  Error: "border-destructive/40 bg-destructive/10 text-destructive",
};

const SYNC_LOG = [
  { ts: "2026-05-28 09:42:11", system: "SAP S/4HANA", object: "Purchase Orders", count: 12, status: "Success" },
  { ts: "2026-05-28 09:42:09", system: "SAP S/4HANA", object: "Vendor Master Δ", count: 3, status: "Success" },
  { ts: "2026-05-28 08:15:02", system: "SAP Ariba", object: "Sourcing Awards", count: 1, status: "Success" },
  { ts: "2026-05-27 22:00:00", system: "Kyriba", object: "FX Rates (INR/EUR/USD)", count: 36, status: "Success" },
  { ts: "2026-05-27 14:11:48", system: "SAP S/4HANA", object: "GRN Postings", count: 5, status: "Success" },
  { ts: "2026-05-27 09:42:00", system: "SharePoint DMS", object: "Contract sync", count: 0, status: "Auth expired" },
];

export function IntegrationsTab() {
  const [autoSync, setAutoSync] = useState(true);
  const [interval, setInterval] = useState("15");
  const [client, setClient] = useState("400");
  const [system, setSystem] = useState("PRD");

  const sap = INTEGRATIONS.find((i) => i.id === "sap-s4")!;

  return (
    <div className="space-y-6">
      {/* Summary strip */}
      <div className="grid gap-3 md:grid-cols-4">
        <SummaryCard label="Active Integrations" value="3 / 4" tone="ok" />
        <SummaryCard label="Last ERP Sync" value="09:42 IST" tone="ok" />
        <SummaryCard label="Objects Synced Today" value="56" />
        <SummaryCard label="Auth Failures (7d)" value="1" tone="warn" />
      </div>

      {/* SAP detail panel */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-md bg-[#0FAAFF]/15 text-[#0FAAFF]">
                <Database className="h-5 w-5" />
              </span>
              <div>
                <CardTitle className="text-base">SAP S/4HANA · ERP of Record</CardTitle>
                <p className="text-xs text-muted-foreground">
                  Primary source for Purchase Orders, Goods Receipts, Vendor Master and Cost Centers.
                </p>
              </div>
            </div>
          </div>
          <Badge className={cn("gap-1 border", STATUS_CLASSES[sap.status])}>
            <CheckCircle2 className="h-3 w-3" /> {sap.status}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <FieldRow label="Endpoint (OData)">
              <Input defaultValue={sap.endpoint} className="font-mono text-xs" />
            </FieldRow>
            <FieldRow label="Auth Method">
              <Input defaultValue="OAuth 2.0 · Client Credentials" disabled />
            </FieldRow>
            <FieldRow label="SAP Client">
              <Input value={client} onChange={(e) => setClient(e.target.value)} />
            </FieldRow>
            <FieldRow label="System">
              <Input value={system} onChange={(e) => setSystem(e.target.value)} />
            </FieldRow>
            <FieldRow label="PO Service">
              <Input defaultValue="API_PURCHASEORDER_PROCESS_SRV" className="font-mono text-xs" />
            </FieldRow>
            <FieldRow label="Vendor Service">
              <Input defaultValue="API_BUSINESS_PARTNER" className="font-mono text-xs" />
            </FieldRow>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border bg-muted/30 p-3">
            <div className="flex items-center gap-3">
              <Switch checked={autoSync} onCheckedChange={setAutoSync} id="autosync" />
              <div>
                <Label htmlFor="autosync" className="text-sm font-medium">
                  Auto-pull POs from SAP
                </Label>
                <p className="text-xs text-muted-foreground">
                  Polls API_PURCHASEORDER_PROCESS_SRV at the configured cadence.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="interval" className="text-xs text-muted-foreground">Interval (min)</Label>
              <Input
                id="interval"
                value={interval}
                onChange={(e) => setInterval(e.target.value)}
                className="h-8 w-20"
              />
              <Button size="sm" variant="outline">
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Test Connection
              </Button>
              <Button size="sm">
                <Settings2 className="mr-1.5 h-3.5 w-3.5" /> Save
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Other systems */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Connected Systems</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>System</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Synced Objects</TableHead>
                <TableHead>Last Sync</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {INTEGRATIONS.map((i) => {
                const Icon = i.icon;
                return (
                  <TableRow key={i.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="grid h-7 w-7 place-items-center rounded-md bg-muted text-foreground">
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <div>
                          <p className="text-sm font-medium">{i.name}</p>
                          <p className="text-[11px] text-muted-foreground">{i.vendor}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px]">{i.category}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{i.syncedObjects}</TableCell>
                    <TableCell className="text-xs">{i.lastSync}</TableCell>
                    <TableCell>
                      <Badge className={cn("border text-[10px]", STATUS_CLASSES[i.status])}>
                        {i.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="ghost">
                        {i.status === "Connected" ? "Configure" : "Connect"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Sync log */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Recent Sync Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>System</TableHead>
                <TableHead>Object</TableHead>
                <TableHead className="text-right">Records</TableHead>
                <TableHead>Result</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {SYNC_LOG.map((s, idx) => (
                <TableRow key={idx}>
                  <TableCell className="font-mono text-[11px]">{s.ts}</TableCell>
                  <TableCell className="text-sm">{s.system}</TableCell>
                  <TableCell className="text-sm">{s.object}</TableCell>
                  <TableCell className="text-right font-mono text-xs">{s.count}</TableCell>
                  <TableCell>
                    <Badge
                      className={cn(
                        "border text-[10px]",
                        s.status === "Success"
                          ? STATUS_CLASSES.Connected
                          : STATUS_CLASSES.Error,
                      )}
                    >
                      {s.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "ok" | "warn";
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-[11px] uppercase tracking-wider text-muted-foreground">
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p
          className={cn(
            "font-serif text-2xl",
            tone === "ok" && "text-emerald-600",
            tone === "warn" && "text-amber-600",
          )}
        >
          {value}
        </p>
      </CardContent>
    </Card>
  );
}