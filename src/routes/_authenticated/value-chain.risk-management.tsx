import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, ShieldCheck, ShieldAlert } from "lucide-react";
import { PageShell } from "@/components/shell/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/value-chain/risk-management")({
  component: Page,
});

type Sev = "High" | "Medium" | "Low";

const RISKS: { id: string; title: string; category: string; severity: Sev; likelihood: number; impact: number; owner: string; mitigation: string; status: string }[] = [
  { id: "R-01", title: "Schuler India delivery slip (sea freight congestion)", category: "Schedule", severity: "High", likelihood: 4, impact: 5, owner: "V. Shah", mitigation: "Dual-mode air-sea split for critical sub-assemblies", status: "Mitigating" },
  { id: "R-02", title: "11kV substation tie-in window (DISCOM clearance)", category: "Statutory", severity: "High", likelihood: 3, impact: 5, owner: "A. Deshmukh", mitigation: "Pre-filed DISCOM application + escalation matrix", status: "Open" },
  { id: "R-03", title: "INR-EUR exposure on residual 35% milestone", category: "Financial", severity: "Medium", likelihood: 4, impact: 3, owner: "Treasury", mitigation: "Forward cover booked for €1.2M @ 91.30", status: "Mitigated" },
  { id: "R-04", title: "Bay-7 civil readiness vs commissioning date", category: "Site", severity: "Medium", likelihood: 3, impact: 4, owner: "R. Kulkarni", mitigation: "Daily LPS huddle; parallel anchor-bolt pour", status: "Mitigating" },
  { id: "R-05", title: "Operator skill gap on robotic coiling head", category: "Operational", severity: "Medium", likelihood: 3, impact: 3, owner: "Plant HR", mitigation: "12-week OEM-led training cohort", status: "Open" },
  { id: "R-06", title: "Spares & consumables stock-out in first 90 days", category: "Operational", severity: "Low", likelihood: 2, impact: 3, owner: "Stores", mitigation: "OEM consignment stock at Halol", status: "Mitigated" },
];

const sevBadge = (s: Sev) =>
  s === "High"
    ? "border-destructive/40 text-destructive bg-destructive/10"
    : s === "Medium"
      ? "border-amber-400 text-amber-600 bg-amber-500/10"
      : "border-emerald-500/40 text-emerald-600 bg-emerald-500/10";

function Page() {
  return (
    <PageShell
      title="Stage 3 — Risk Management"
      description="Project-level risk register, mitigation plans and gate-readiness check before contract award. Stage 3 of the CapEx value chain."
      actions={
        <>
          <Button variant="outline" size="sm">
            Risk Heatmap
          </Button>
          <Button size="sm">Add Risk</Button>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              High Risks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl text-destructive">2</p>
            <p className="text-[11px] text-destructive inline-flex items-center gap-1">
              <ShieldAlert className="h-3 w-3" /> Gate-blocking
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Medium / Low
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">3 / 1</p>
            <p className="text-[11px] text-muted-foreground">Tracked weekly</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Mitigation Coverage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">83%</p>
            <Progress value={83} className="mt-2 h-1.5" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Gate 3 Readiness
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-xl text-emerald-600 inline-flex items-center gap-1">
              <ShieldCheck className="h-4 w-4" /> Cleared
            </p>
            <p className="text-[11px] text-muted-foreground">21 Mar 2026</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Risk Register</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Risk</th>
                <th className="py-2 pr-3">Category</th>
                <th className="py-2 pr-3">Severity</th>
                <th className="py-2 pr-3">L × I</th>
                <th className="py-2 pr-3">Owner</th>
                <th className="py-2 pr-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {RISKS.map((r) => (
                <tr key={r.id} className="border-b last:border-b-0">
                  <td className="py-3 pr-3 font-mono text-xs">{r.id}</td>
                  <td className="py-3 pr-3">
                    <p className="font-medium">{r.title}</p>
                    <p className="text-[11px] text-muted-foreground">{r.mitigation}</p>
                  </td>
                  <td className="py-3 pr-3 text-xs text-muted-foreground">{r.category}</td>
                  <td className="py-3 pr-3">
                    <Badge variant="outline" className={cn("text-[10px]", sevBadge(r.severity))}>
                      {r.severity === "High" && <AlertTriangle className="mr-1 h-3 w-3" />}
                      {r.severity}
                    </Badge>
                  </td>
                  <td className="py-3 pr-3 font-mono text-xs">
                    {r.likelihood} × {r.impact}
                  </td>
                  <td className="py-3 pr-3 text-xs">{r.owner}</td>
                  <td className="py-3 pr-3">
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px]",
                        r.status === "Mitigated"
                          ? "border-emerald-500/40 text-emerald-600"
                          : r.status === "Mitigating"
                            ? "border-accent/40 text-accent"
                            : "border-amber-400 text-amber-600",
                      )}
                    >
                      {r.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </PageShell>
  );
}