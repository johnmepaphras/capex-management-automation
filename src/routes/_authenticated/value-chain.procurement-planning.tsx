import { createFileRoute } from "@tanstack/react-router";
import { Calendar, Package, Truck, AlertCircle, CheckCircle2 } from "lucide-react";
import { PageShell } from "@/components/shell/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatINR } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/value-chain/procurement-planning")({
  component: Page,
});

const POS = [
  {
    id: "PO-2026-1188",
    vendor: "Schuler India Pvt Ltd",
    item: "Robotic Coiling Cell (Line A)",
    value: 825_000_000,
    eta: "12 Aug 2026",
    status: "In Production",
    progress: 62,
  },
  {
    id: "PO-2026-1189",
    vendor: "Schuler India Pvt Ltd",
    item: "Robotic Coiling Cell (Line B)",
    value: 660_000_000,
    eta: "28 Aug 2026",
    status: "In Production",
    progress: 48,
  },
  {
    id: "PO-2026-1192",
    vendor: "ABB India",
    item: "ACS880 Drives & Switchgear",
    value: 142_000_000,
    eta: "18 Jul 2026",
    status: "Dispatched",
    progress: 88,
  },
  {
    id: "PO-2026-1196",
    vendor: "Festo Controls",
    item: "Pneumatic Actuator Sets",
    value: 38_000_000,
    eta: "02 Jul 2026",
    status: "Customs Hold",
    progress: 70,
  },
];

const MILESTONES = [
  { week: "W22", label: "Foundation casting (Halol Bay 7)", status: "done" },
  { week: "W24", label: "Drive panels site-delivery", status: "active" },
  { week: "W27", label: "Mechanical erection — Line A", status: "pending" },
  { week: "W30", label: "Mechanical erection — Line B", status: "pending" },
  { week: "W33", label: "Electrical loop check", status: "pending" },
  { week: "W35", label: "Cold commissioning", status: "pending" },
];

function Page() {
  return (
    <PageShell
      title="Procurement Planning"
      description="Translate vendor awards into POs, schedules and delivery milestones — keeping CapEx cash-flow aligned with project execution."
      actions={
        <>
          <Button variant="outline" size="sm">
            <Calendar className="mr-1.5 h-4 w-4" /> Export Schedule
          </Button>
          <Button size="sm">Issue New PO</Button>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Open POs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">12</p>
            <p className="text-xs text-muted-foreground">across 4 projects</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Committed Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">{formatINR(1_665_000_000)}</p>
            <p className="text-xs text-accent">88% of CapEx ceiling</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              On-Time Delivery
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">94.2%</p>
            <Progress value={94} className="mt-2 h-1.5" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              At-Risk Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl text-amber-600">2</p>
            <p className="text-xs text-muted-foreground">Customs / vendor delay</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Active Purchase Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>PO</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>ETA</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-32">Progress</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {POS.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <p className="font-mono text-xs">{p.id}</p>
                      <p className="text-[11px] text-muted-foreground">{p.vendor}</p>
                    </TableCell>
                    <TableCell className="text-sm">{p.item}</TableCell>
                    <TableCell className="font-mono text-xs">{formatINR(p.value)}</TableCell>
                    <TableCell className="text-sm">{p.eta}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          p.status === "Customs Hold"
                            ? "border-amber-400 text-amber-600"
                            : p.status === "Dispatched"
                              ? "border-accent/40 text-accent"
                              : "border-border"
                        }
                      >
                        {p.status === "Customs Hold" && (
                          <AlertCircle className="mr-1 h-3 w-3" />
                        )}
                        {p.status === "Dispatched" && <Truck className="mr-1 h-3 w-3" />}
                        {p.status === "In Production" && <Package className="mr-1 h-3 w-3" />}
                        {p.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Progress value={p.progress} className="h-1.5" />
                      <span className="text-[11px] text-muted-foreground">{p.progress}%</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Delivery Milestones</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {MILESTONES.map((m) => (
                <li key={m.week} className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 grid h-6 w-12 shrink-0 place-items-center rounded-md text-[11px] font-medium ${
                      m.status === "done"
                        ? "bg-accent/15 text-accent"
                        : m.status === "active"
                          ? "bg-foreground/10 text-foreground"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {m.week}
                  </span>
                  <div className="flex-1 pt-0.5">
                    <p className="text-sm leading-tight">{m.label}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {m.status === "done"
                        ? "Completed"
                        : m.status === "active"
                          ? "In progress"
                          : "Planned"}
                    </p>
                  </div>
                  {m.status === "done" && <CheckCircle2 className="h-4 w-4 text-accent" />}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
