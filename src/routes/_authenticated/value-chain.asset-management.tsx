import { createFileRoute } from "@tanstack/react-router";
import { Lock, Boxes, Receipt, Wrench } from "lucide-react";
import { PageShell } from "@/components/shell/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/value-chain/asset-management")({
  component: Page,
});

function Page() {
  return (
    <PageShell
      title="Stage 7 — Asset Management"
      description="Capitalisation in SAP FI-AA, depreciation schedule, AMC tracking and lifecycle disposal — the post-handover life of the CapEx asset."
      actions={
        <Button variant="outline" size="sm" disabled>
          <Lock className="mr-1.5 h-4 w-4" /> Unlocks after Stage 6
        </Button>
      }
    >
      <Card className="border-amber-500/40 bg-amber-500/5">
        <CardContent className="flex items-start gap-3 p-4">
          <Lock className="mt-0.5 h-5 w-5 text-amber-600" />
          <div>
            <p className="text-sm font-medium">Stage 6 (Closure & Handover) is still in progress.</p>
            <p className="text-xs text-muted-foreground">
              Asset capitalisation in SAP becomes live once Performance Guarantee Test and the
              Polycab Acceptance sign-off are completed. The preview below shows the data model
              that will be populated on go-live.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1.5">
              <Boxes className="h-3.5 w-3.5" /> Asset Master
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 text-sm">
            <Row label="Asset code" value="HAL-WDM-12" muted />
            <Row label="Class" value="P&M — Wire Drawing" />
            <Row label="Cost centre" value="HAL-MFG-07" />
            <Row label="Useful life" value="15 years" />
            <Row label="Capitalisation date" value="Pending" muted />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1.5">
              <Receipt className="h-3.5 w-3.5" /> Depreciation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 text-sm">
            <Row label="Method" value="WDV (Cos Act)" />
            <Row label="Rate" value="18.10% p.a." />
            <Row label="Gross block" value="—" muted />
            <Row label="Accumulated dep." value="—" muted />
            <Row label="Net book value" value="—" muted />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1.5">
              <Wrench className="h-3.5 w-3.5" /> AMC & Lifecycle
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 text-sm">
            <Row label="OEM warranty" value="24 months from SAT" />
            <Row label="AMC vendor" value="Schuler India" />
            <Row label="Next overhaul" value="48 months post-comm." />
            <Row label="Disposal year" value="FY 2041-42" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Capitalisation Checklist (SAP FI-AA)</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 md:grid-cols-2">
          {[
            ["Final cost roll-up from WBS", "Pending"],
            ["Forex revaluation closure", "Pending"],
            ["Customs & GST capitalisation entry", "Pending"],
            ["Insurance policy mapping (asset tag)", "Pending"],
            ["Useful-life & depreciation key in AS02", "Pending"],
            ["Plant Head sign-off on capitalisation date", "Pending"],
          ].map(([label, status]) => (
            <div
              key={label}
              className="flex items-center justify-between rounded-md border bg-muted/20 p-3 text-sm"
            >
              <span>{label}</span>
              <Badge variant="outline" className="border-amber-400 text-amber-600">
                {status}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </PageShell>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={muted ? "font-mono text-muted-foreground" : "font-mono"}>{value}</span>
    </div>
  );
}