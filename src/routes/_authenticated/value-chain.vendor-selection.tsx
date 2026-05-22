import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Star, ShieldCheck, AlertTriangle, FileCheck2, Users } from "lucide-react";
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

export const Route = createFileRoute("/_authenticated/value-chain/vendor-selection")({
  component: Page,
});

const RFQ = {
  id: "RFQ-2026-0142",
  project: "Halol Plant — Robotic Coiling Line",
  capexId: "CPX-2026-0378",
  budget: 1_620_000_000,
  closes: "28 May 2026",
};

const VENDORS = [
  {
    name: "Schuler India Pvt Ltd",
    location: "Pune, MH",
    quote: 1_485_000_000,
    delivery: "22 weeks",
    technical: 92,
    commercial: 88,
    compliance: "Verified",
    risk: "Low",
    rating: 4.7,
    recommended: true,
  },
  {
    name: "Bharat FormTech Industries",
    location: "Ahmedabad, GJ",
    quote: 1_392_000_000,
    delivery: "26 weeks",
    technical: 84,
    commercial: 94,
    compliance: "Verified",
    risk: "Medium",
    rating: 4.3,
    recommended: false,
  },
  {
    name: "Nidec Press & Automation",
    location: "Chennai, TN",
    quote: 1_612_000_000,
    delivery: "20 weeks",
    technical: 95,
    commercial: 78,
    compliance: "Verified",
    risk: "Low",
    rating: 4.8,
    recommended: false,
  },
  {
    name: "Larsen Press Components",
    location: "Vadodara, GJ",
    quote: 1_298_000_000,
    delivery: "30 weeks",
    technical: 72,
    commercial: 96,
    compliance: "Pending TDS-2",
    risk: "High",
    rating: 3.9,
    recommended: false,
  },
];

const JOURNEY = [
  { label: "RFQ Floated", date: "02 May", done: true },
  { label: "Bids Received", date: "18 May", done: true },
  { label: "Technical Eval.", date: "22 May", done: true },
  { label: "Commercial Eval.", date: "26 May", done: false, active: true },
  { label: "L1 Negotiation", date: "30 May", done: false },
  { label: "PO Award", date: "05 Jun", done: false },
];

function Page() {
  return (
    <PageShell
      title="Vendor Selection"
      description="Multi-criteria evaluation of bidders against an approved CapEx — technical, commercial, compliance and risk scoring leading to PO award."
      actions={
        <>
          <Button variant="outline" size="sm">
            <FileCheck2 className="mr-1.5 h-4 w-4" /> CER Pack
          </Button>
          <Button size="sm">Recommend to CFO</Button>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              RFQ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-sm">{RFQ.id}</p>
            <p className="mt-1 text-xs text-muted-foreground">Linked: {RFQ.capexId}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Approved Budget
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-xl">{formatINR(RFQ.budget)}</p>
            <p className="mt-1 text-xs text-muted-foreground">Per CapEx CFO approval</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Bids Received
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-xl">4 of 6</p>
            <p className="mt-1 text-xs text-muted-foreground">Closes {RFQ.closes}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Recommended L1
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-base text-foreground">Schuler India</p>
            <p className="mt-1 text-xs text-accent">8.3% under budget</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Selection Journey</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-2">
            {JOURNEY.map((s, i) => (
              <div key={s.label} className="flex items-center gap-2">
                <div
                  className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs ${
                    s.done
                      ? "border-accent/40 bg-accent/10 text-accent"
                      : s.active
                        ? "border-foreground/30 bg-foreground/5 text-foreground"
                        : "border-border text-muted-foreground"
                  }`}
                >
                  {s.done ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <span className="grid h-3.5 w-3.5 place-items-center rounded-full border text-[9px]">
                      {i + 1}
                    </span>
                  )}
                  <span className="font-medium">{s.label}</span>
                  <span className="text-muted-foreground">· {s.date}</span>
                </div>
                {i < JOURNEY.length - 1 && (
                  <span className="h-px w-4 bg-border" aria-hidden />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-medium">Bid Comparative Statement</CardTitle>
          <Badge variant="secondary" className="bg-accent/15 text-accent border-0">
            <Users className="mr-1 h-3 w-3" /> 4 bidders
          </Badge>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vendor</TableHead>
                <TableHead>Quote</TableHead>
                <TableHead>Delivery</TableHead>
                <TableHead>Technical</TableHead>
                <TableHead>Commercial</TableHead>
                <TableHead>Compliance</TableHead>
                <TableHead>Risk</TableHead>
                <TableHead>Rating</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {VENDORS.map((v) => (
                <TableRow
                  key={v.name}
                  className={v.recommended ? "bg-accent/5" : ""}
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{v.name}</span>
                      {v.recommended && (
                        <Badge className="border-0 bg-accent text-accent-foreground text-[10px]">
                          L1 · Recommended
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{v.location}</p>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{formatINR(v.quote)}</TableCell>
                  <TableCell className="text-sm">{v.delivery}</TableCell>
                  <TableCell className="w-28">
                    <Progress value={v.technical} className="h-1.5" />
                    <span className="text-[11px] text-muted-foreground">{v.technical}/100</span>
                  </TableCell>
                  <TableCell className="w-28">
                    <Progress value={v.commercial} className="h-1.5" />
                    <span className="text-[11px] text-muted-foreground">{v.commercial}/100</span>
                  </TableCell>
                  <TableCell className="text-xs">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck
                        className={`h-3.5 w-3.5 ${
                          v.compliance === "Verified" ? "text-accent" : "text-amber-500"
                        }`}
                      />
                      {v.compliance}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        v.risk === "Low"
                          ? "border-accent/40 text-accent"
                          : v.risk === "Medium"
                            ? "border-amber-400 text-amber-600"
                            : "border-destructive/40 text-destructive"
                      }
                    >
                      {v.risk === "High" && <AlertTriangle className="mr-1 h-3 w-3" />}
                      {v.risk}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 text-sm">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {v.rating}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PageShell>
  );
}
