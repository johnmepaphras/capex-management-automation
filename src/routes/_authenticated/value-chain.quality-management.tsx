import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, ClipboardCheck, XOctagon, ShieldAlert } from "lucide-react";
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

export const Route = createFileRoute("/_authenticated/value-chain/quality-management")({
  component: Page,
});

const ITPS = [
  { stage: "Vendor FAT — Coiling Cell", planned: "08 Jul", actual: "10 Jul", result: "Pass", witness: "TÜV India" },
  { stage: "Pre-Dispatch Inspection", planned: "22 Jul", actual: "22 Jul", result: "Pass w/ Obs", witness: "Polycab QA" },
  { stage: "Site Receipt — Visual & Dim.", planned: "01 Aug", actual: "03 Aug", result: "Pass", witness: "Site QA" },
  { stage: "Mechanical Erection Hold-Pt", planned: "18 Aug", actual: "—", result: "Scheduled", witness: "Site QA" },
  { stage: "Electrical Loop SAT", planned: "02 Sep", actual: "—", result: "Scheduled", witness: "OEM + Polycab" },
];

const NCRS = [
  { id: "NCR-118", item: "Drive cabinet IP rating mislabeled (IP54 vs IP55 spec)", severity: "Minor", status: "Closed" },
  { id: "NCR-121", item: "Coil tension transducer calibration cert. missing", severity: "Major", status: "CAPA Open" },
  { id: "NCR-124", item: "HMI software version not matching PO Rev. C", severity: "Critical", status: "Vendor Rework" },
];

function Page() {
  return (
    <PageShell
      title="Quality Management"
      description="Inspection & Test Plans, FAT/SAT witnessing, NCR/CAPA tracking and quality KPIs for the CapEx asset before handover."
      actions={
        <>
          <Button variant="outline" size="sm">
            <ClipboardCheck className="mr-1.5 h-4 w-4" /> ITP Library
          </Button>
          <Button size="sm">Raise NCR</Button>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              First-Pass Yield
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">96.8%</p>
            <Progress value={97} className="mt-2 h-1.5" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              ITP Coverage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">14 / 18</p>
            <p className="text-xs text-muted-foreground">Hold points cleared</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Open NCRs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">2</p>
            <p className="text-xs text-amber-600">1 critical · 1 major</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              CAPA Closure
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">11 d</p>
            <p className="text-xs text-accent">avg, target ≤ 14 d</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Inspection & Test Plan — Coiling Line</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Stage</TableHead>
                <TableHead>Planned</TableHead>
                <TableHead>Actual</TableHead>
                <TableHead>Witness</TableHead>
                <TableHead>Result</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ITPS.map((i) => (
                <TableRow key={i.stage}>
                  <TableCell className="text-sm font-medium">{i.stage}</TableCell>
                  <TableCell className="text-sm">{i.planned}</TableCell>
                  <TableCell className="text-sm">{i.actual}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{i.witness}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        i.result === "Pass"
                          ? "border-accent/40 text-accent"
                          : i.result === "Pass w/ Obs"
                            ? "border-amber-400 text-amber-600"
                            : "border-border text-muted-foreground"
                      }
                    >
                      {i.result === "Pass" && <BadgeCheck className="mr-1 h-3 w-3" />}
                      {i.result}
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
          <CardTitle className="text-sm font-medium">Non-Conformance & CAPA Register</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {NCRS.map((n) => (
            <div
              key={n.id}
              className="flex items-start justify-between gap-3 rounded-md border bg-muted/20 p-3"
            >
              <div className="flex items-start gap-2">
                {n.severity === "Critical" ? (
                  <XOctagon className="mt-0.5 h-4 w-4 text-destructive" />
                ) : n.severity === "Major" ? (
                  <ShieldAlert className="mt-0.5 h-4 w-4 text-amber-500" />
                ) : (
                  <BadgeCheck className="mt-0.5 h-4 w-4 text-muted-foreground" />
                )}
                <div>
                  <p className="text-sm font-medium">{n.item}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {n.id} · Severity: {n.severity}
                  </p>
                </div>
              </div>
              <Badge
                variant="outline"
                className={
                  n.status === "Closed"
                    ? "border-accent/40 text-accent"
                    : "border-amber-400 text-amber-600"
                }
              >
                {n.status}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </PageShell>
  );
}
