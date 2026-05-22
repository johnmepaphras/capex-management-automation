import { createFileRoute } from "@tanstack/react-router";
import { Power, Zap, Gauge, CheckCircle2, Clock } from "lucide-react";
import { PageShell } from "@/components/shell/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export const Route = createFileRoute("/_authenticated/value-chain/commissioning")({
  component: Page,
});

const PROTOCOLS = [
  { code: "PC-01", name: "Mechanical Pre-Commissioning", progress: 100, status: "Complete" },
  { code: "PC-02", name: "Lubrication & Hydraulic Fill", progress: 100, status: "Complete" },
  { code: "PC-03", name: "Electrical Energisation (LT)", progress: 100, status: "Complete" },
  { code: "PC-04", name: "Cold Run — No Load", progress: 86, status: "In Progress" },
  { code: "PC-05", name: "Hot Run — With Load", progress: 22, status: "In Progress" },
  { code: "PC-06", name: "Performance Guarantee Test", progress: 0, status: "Scheduled" },
  { code: "PC-07", name: "OEM Sign-off & SAT", progress: 0, status: "Scheduled" },
];

const SIGNOFFS = [
  { name: "Mechanical Erection", role: "Site Engineer", status: "Signed" },
  { name: "Electrical & Instr.", role: "EI Lead", status: "Signed" },
  { name: "Safety & HAZOP", role: "HSE Manager", status: "Signed" },
  { name: "Production Trial Run", role: "Plant Head", status: "Pending" },
  { name: "OEM Performance Cert.", role: "Schuler India", status: "Pending" },
  { name: "Polycab Acceptance", role: "Project Director", status: "Pending" },
];

function Page() {
  return (
    <PageShell
      title="Commissioning of Machinery"
      description="Stage-gated commissioning protocols, energisation logs, performance guarantee tests and OEM SAT — proving the CapEx asset is fit for production."
      actions={
        <>
          <Button variant="outline" size="sm">
            <Gauge className="mr-1.5 h-4 w-4" /> Performance Log
          </Button>
          <Button size="sm">Generate SAT Report</Button>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Asset Tag
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-sm">HAL-RCL-01</p>
            <p className="text-[11px] text-muted-foreground">Bay 7 · Halol</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Energised
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-xl">14 Sep 2026</p>
            <p className="text-[11px] text-accent inline-flex items-center gap-1">
              <Zap className="h-3 w-3" /> Live · 11 kV
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              PG Test Output
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">112%</p>
            <p className="text-[11px] text-accent">of guaranteed throughput</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              OEE (last 72 h)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl">82.4%</p>
            <Progress value={82} className="mt-2 h-1.5" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Commissioning Protocols</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {PROTOCOLS.map((p) => (
            <div key={p.code} className="flex items-center gap-4">
              <div className="w-16 shrink-0 font-mono text-xs text-muted-foreground">
                {p.code}
              </div>
              <div className="flex-1">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium">{p.name}</span>
                  <Badge
                    variant="outline"
                    className={
                      p.status === "Complete"
                        ? "border-accent/40 text-accent"
                        : p.status === "In Progress"
                          ? "border-foreground/30"
                          : "border-border text-muted-foreground"
                    }
                  >
                    {p.status === "Complete" && <CheckCircle2 className="mr-1 h-3 w-3" />}
                    {p.status === "Scheduled" && <Clock className="mr-1 h-3 w-3" />}
                    {p.status === "In Progress" && <Power className="mr-1 h-3 w-3" />}
                    {p.status}
                  </Badge>
                </div>
                <Progress value={p.progress} className="h-1.5" />
              </div>
              <div className="w-10 shrink-0 text-right text-xs font-mono text-muted-foreground">
                {p.progress}%
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Acceptance Sign-offs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {SIGNOFFS.map((s) => (
              <div
                key={s.name}
                className="flex items-center justify-between rounded-md border bg-muted/20 p-3"
              >
                <div>
                  <p className="text-sm font-medium">{s.name}</p>
                  <p className="text-[11px] text-muted-foreground">{s.role}</p>
                </div>
                <Badge
                  variant="outline"
                  className={
                    s.status === "Signed"
                      ? "border-accent/40 text-accent"
                      : "border-amber-400 text-amber-600"
                  }
                >
                  {s.status === "Signed" && <CheckCircle2 className="mr-1 h-3 w-3" />}
                  {s.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </PageShell>
  );
}
