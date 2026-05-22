import { createFileRoute } from "@tanstack/react-router";
import { Wrench, CheckCircle2, MapPin, Camera, Archive } from "lucide-react";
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

export const Route = createFileRoute("/_authenticated/value-chain/snagging")({
  component: Page,
});

const SNAGS = [
  {
    id: "SNAG-2026-041",
    area: "Coiler 1 — Hyd. line",
    issue: "Minor hydraulic oil seep at fitting J-12",
    raised: "12 Sep",
    owner: "Schuler — V. Mehta",
    priority: "High",
    status: "Remediated",
  },
  {
    id: "SNAG-2026-044",
    area: "Control Room",
    issue: "HMI screen brightness drift after 2h run",
    raised: "13 Sep",
    owner: "ABB — R. Kumar",
    priority: "Medium",
    status: "In Progress",
  },
  {
    id: "SNAG-2026-047",
    area: "Drive Panel A",
    issue: "Cable gland IP rating reseat required",
    raised: "14 Sep",
    owner: "Site EI",
    priority: "Low",
    status: "Open",
  },
  {
    id: "SNAG-2026-049",
    area: "Walkway W-3",
    issue: "Anti-skid coating finish below spec",
    raised: "14 Sep",
    owner: "Civil Contractor",
    priority: "Low",
    status: "Open",
  },
  {
    id: "SNAG-2026-052",
    area: "Coiler 2 — Sensor",
    issue: "Tension sensor recalibration after PG run",
    raised: "15 Sep",
    owner: "OEM",
    priority: "Medium",
    status: "Remediated",
  },
];

const HANDOVER = [
  { label: "As-built drawings (issued for record)", done: true },
  { label: "O&M manuals (digital + 2 hard copies)", done: true },
  { label: "Spare parts list & critical inventory", done: true },
  { label: "Operator & maintenance training (3 batches)", done: true },
  { label: "Warranty & DLP documentation", done: false },
  { label: "Capitalisation entry to SAP Asset Master", done: false },
];

function Page() {
  return (
    <PageShell
      title="Snagging & Remediation"
      description="Punch-list capture, remediation tracking and final handover dossier — closing the CapEx loop into operations and SAP asset capitalisation."
      actions={
        <>
          <Button variant="outline" size="sm">
            <Camera className="mr-1.5 h-4 w-4" /> Capture Snag
          </Button>
          <Button size="sm">
            <Archive className="mr-1.5 h-4 w-4" /> Handover Pack
          </Button>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Total Snags
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">52</p>
            <p className="text-[11px] text-muted-foreground">Across 9 zones</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Closed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl text-accent">44</p>
            <Progress value={(44 / 52) * 100} className="mt-2 h-1.5" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              High Priority Open
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl text-amber-600">1</p>
            <p className="text-[11px] text-muted-foreground">SLA: 24 h</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Handover Readiness
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">86%</p>
            <Progress value={86} className="mt-2 h-1.5" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Punch List</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Area</TableHead>
                <TableHead>Issue</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {SNAGS.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-mono text-xs">{s.id}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 text-sm">
                      <MapPin className="h-3 w-3 text-muted-foreground" />
                      {s.area}
                    </span>
                    <p className="text-[10px] text-muted-foreground">Raised {s.raised}</p>
                  </TableCell>
                  <TableCell className="text-sm">{s.issue}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{s.owner}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        s.priority === "High"
                          ? "border-destructive/40 text-destructive"
                          : s.priority === "Medium"
                            ? "border-amber-400 text-amber-600"
                            : "border-border text-muted-foreground"
                      }
                    >
                      {s.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        s.status === "Remediated"
                          ? "border-accent/40 text-accent"
                          : s.status === "In Progress"
                            ? "border-foreground/30"
                            : "border-amber-400 text-amber-600"
                      }
                    >
                      {s.status === "Remediated" && <CheckCircle2 className="mr-1 h-3 w-3" />}
                      {s.status === "In Progress" && <Wrench className="mr-1 h-3 w-3" />}
                      {s.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Handover Dossier Checklist</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 md:grid-cols-2">
            {HANDOVER.map((h) => (
              <div
                key={h.label}
                className="flex items-center gap-3 rounded-md border bg-muted/20 p-3"
              >
                <div
                  className={`grid h-5 w-5 place-items-center rounded-full ${
                    h.done ? "bg-accent/20 text-accent" : "border border-dashed text-muted-foreground"
                  }`}
                >
                  {h.done && <CheckCircle2 className="h-3.5 w-3.5" />}
                </div>
                <span className={`text-sm ${h.done ? "" : "text-muted-foreground"}`}>
                  {h.label}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </PageShell>
  );
}
