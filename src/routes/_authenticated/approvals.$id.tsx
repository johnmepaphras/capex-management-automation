import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { z } from "zod";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import {
  ArrowLeft,
  FileText,
  Download,
  Eye,
  CalendarDays,
  User,
  Building2,
  Tag,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ApprovalChain } from "@/components/approvals/approval-chain";
import { DecisionPanel } from "@/components/approvals/decision-panel";
import { FinancialSnapshotReadOnly } from "@/components/approvals/financial-snapshot-readonly";
import { getSubmission } from "@/lib/approvals-data";
import { formatINR } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const search = z.object({
  mode: fallback(z.enum(["review", "view"]), "review").default("review"),
});

export const Route = createFileRoute("/_authenticated/approvals/$id")({
  validateSearch: zodValidator(search),
  loader: ({ params }) => {
    const s = getSubmission(params.id);
    if (!s) throw notFound();
    return s;
  },
  component: SubmissionDetail,
  notFoundComponent: () => (
    <div className="p-10 text-center">
      <h2 className="font-serif text-2xl">Submission not found</h2>
      <p className="mt-2 text-sm text-muted-foreground">It may have been withdrawn.</p>
      <Button asChild className="mt-4">
        <Link to="/approvals">Back to approvals</Link>
      </Button>
    </div>
  ),
});

const SEVERITY: Record<string, string> = {
  High: "bg-rose-500/15 text-rose-600 border-rose-500/30 dark:text-rose-400",
  Medium: "bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-400",
  Low: "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-400",
};

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="mt-0.5 text-sm text-foreground">{value}</div>
    </div>
  );
}

function SubmissionDetail() {
  const s = Route.useLoaderData();
  const { mode } = Route.useSearch();
  const readOnly = mode === "view";

  return (
    <div className="space-y-5 px-4 pb-32 pt-2 md:px-6 lg:pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-5">
        <div className="min-w-0 space-y-1">
          <Button asChild variant="ghost" size="sm" className="-ml-2 h-7 gap-1 text-muted-foreground">
            <Link to="/approvals">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to approvals
            </Link>
          </Button>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h1 className="font-serif text-2xl text-foreground md:text-3xl">{s.project}</h1>
            <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              {s.id}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1"><User className="h-3 w-3" />{s.requestor}</span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1"><Building2 className="h-3 w-3" />{s.department}</span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1"><Tag className="h-3 w-3" />{s.category}</span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" />Submitted {s.submittedOn}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Requested
          </div>
          <div className="font-serif text-3xl font-semibold tabular-nums text-accent">
            {formatINR(s.amount)}
          </div>
          <Badge
            variant="outline"
            className={cn(
              "mt-1",
              s.status === "Pending" && "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
              s.status === "Approved" && "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
              s.status === "Rejected" && "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-400",
              s.status === "Revision Requested" && "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400",
            )}
          >
            {s.status}
          </Badge>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.85fr_1fr]">
        {/* LEFT — submission data */}
        <div className="min-w-0">
          <Tabs defaultValue="general">
            <TabsList className="bg-muted/60">
              <TabsTrigger value="general" className="data-[state=active]:bg-background">General</TabsTrigger>
              <TabsTrigger value="justification" className="data-[state=active]:bg-background">Justification</TabsTrigger>
              <TabsTrigger value="financial" className="data-[state=active]:bg-background">Financial</TabsTrigger>
              <TabsTrigger value="risk" className="data-[state=active]:bg-background">Risk</TabsTrigger>
              <TabsTrigger value="docs" className="data-[state=active]:bg-background">Documents</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="mt-4">
              <div className="rounded-xl border bg-card p-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Project name" value={s.project} />
                  <Field label="Project ID" value={<span className="font-mono">{s.id}</span>} />
                  <Field label="Category" value={s.category} />
                  <Field label="Department" value={s.department} />
                  <Field label="Project manager" value={s.projectManager} />
                  <Field label="Project sponsor" value={s.projectSponsor} />
                  <Field label="Start date" value={s.startDate} />
                  <Field label="End date" value={s.endDate} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="justification" className="mt-4">
              <div className="space-y-5 rounded-xl border bg-card p-5">
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Strategic pillar
                  </div>
                  <Badge className="mt-1 bg-accent/15 text-accent border-0">{s.pillar}</Badge>
                </div>
                <Field label="Description" value={<p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{s.description}</p>} />
                <Field label="Business justification" value={<p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{s.justification}</p>} />
                <Field label="Alternatives considered" value={<p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{s.alternatives}</p>} />
              </div>
            </TabsContent>

            <TabsContent value="financial" className="mt-4 space-y-4">
              <div className="rounded-xl border bg-card p-5">
                <h3 className="font-serif text-base">Cost breakdown</h3>
                <div className="mt-3 overflow-hidden rounded-lg border">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/60 text-[11px] uppercase tracking-wider text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2 text-left font-medium">Description</th>
                        <th className="px-3 py-2 text-left font-medium">Category</th>
                        <th className="px-3 py-2 text-right font-medium">Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {s.costLines.map((l, i) => (
                        <tr key={i} className="border-t">
                          <td className="px-3 py-2">{l.description}</td>
                          <td className="px-3 py-2 text-muted-foreground">{l.category}</td>
                          <td className="px-3 py-2 text-right tabular-nums">{formatINR(l.cost)}</td>
                        </tr>
                      ))}
                      <tr className="border-t bg-muted/40">
                        <td className="px-3 py-2 font-medium" colSpan={2}>Total</td>
                        <td className="px-3 py-2 text-right font-semibold tabular-nums text-accent">{formatINR(s.amount)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border bg-card p-4">
                  <h4 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Operating impact</h4>
                  <dl className="mt-2 space-y-1.5 text-sm">
                    <div className="flex justify-between"><dt className="text-muted-foreground">Annual savings</dt><dd className="tabular-nums">{formatINR(s.annualSavings)}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">OpEx impact</dt><dd className="tabular-nums">{formatINR(s.opexImpact)}</dd></div>
                    <div className="flex justify-between border-t pt-1.5"><dt className="font-medium">Net annual</dt><dd className="font-semibold tabular-nums text-accent">{formatINR(s.annualSavings - s.opexImpact)}</dd></div>
                  </dl>
                </div>
                <div className="rounded-xl border bg-card p-4">
                  <h4 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Assumptions</h4>
                  <dl className="mt-2 space-y-1.5 text-sm">
                    <div className="flex justify-between"><dt className="text-muted-foreground">Useful life</dt><dd>{s.usefulLife} years</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Discount rate</dt><dd>{s.discountRate}%</dd></div>
                  </dl>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="risk" className="mt-4">
              <div className="rounded-xl border bg-card p-5">
                <h3 className="font-serif text-base">Risk register</h3>
                <div className="mt-3 space-y-2">
                  {s.risks.map((r, i) => (
                    <div key={i} className="rounded-lg border p-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground">{r.description}</p>
                          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{r.category}</p>
                        </div>
                        <Badge variant="outline" className={cn("font-normal", SEVERITY[r.severity])}>
                          {r.severity}
                        </Badge>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">Mitigation: </span>
                        {r.mitigation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="docs" className="mt-4">
              <div className="rounded-xl border bg-card p-5">
                <h3 className="font-serif text-base">Supporting documents</h3>
                <ul className="mt-3 divide-y rounded-lg border">
                  {s.documents.map((d) => (
                    <li key={d.name} className="flex items-center gap-3 px-3 py-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-md bg-muted">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">{d.name}</p>
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          {d.type} · {d.size}
                        </p>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Preview">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Download">
                        <Download className="h-4 w-4" />
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* RIGHT — decision panel (desktop) */}
        <aside className="hidden space-y-4 lg:block">
          <div className="rounded-xl border bg-card p-5">
            <h3 className="font-serif text-base">Approval chain</h3>
            <p className="text-xs text-muted-foreground">{s.currentStageLabel}</p>
            <div className="mt-4">
              <ApprovalChain steps={s.approvalChain} />
            </div>
          </div>

          <div className="rounded-xl border bg-card p-5">
            <h3 className="font-serif text-base">Financial snapshot</h3>
            <p className="mb-3 text-xs text-muted-foreground">Read-only view of the requestor's calculator.</p>
            <FinancialSnapshotReadOnly s={s} />
          </div>

          <div className="rounded-xl border bg-card p-5">
            <h3 className="font-serif text-base">Decision</h3>
            <p className="mb-3 text-xs text-muted-foreground">
              Your decision is recorded against {s.id}.
            </p>
            <DecisionPanel submission={s} readOnly={readOnly} />
          </div>
        </aside>
      </div>

      {/* Mobile decision drawer */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-foreground">{s.currentStageLabel}</p>
            <p className="text-[11px] text-muted-foreground">{readOnly ? "Read-only" : "Action required"}</p>
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
                {readOnly ? "View details" : "Open decision"}
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="max-h-[88vh] overflow-y-auto">
              <SheetHeader>
                <SheetTitle className="font-serif">Decision</SheetTitle>
              </SheetHeader>
              <div className="mt-4 space-y-5">
                <div>
                  <h4 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Approval chain</h4>
                  <div className="mt-2"><ApprovalChain steps={s.approvalChain} /></div>
                </div>
                <div>
                  <h4 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Financial snapshot</h4>
                  <div className="mt-2"><FinancialSnapshotReadOnly s={s} /></div>
                </div>
                <DecisionPanel submission={s} readOnly={readOnly} />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </div>
  );
}