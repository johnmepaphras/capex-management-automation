import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  Clock,
  X as XIcon,
  RotateCcw,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  FileText,
  Download,
  Pencil,
  Lock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { StatusPill } from "@/components/my-requests/status-pill";
import { FinancialSnapshotReadOnly } from "@/components/approvals/financial-snapshot-readonly";
import { getMyRequest, type MyRequest } from "@/lib/my-requests-data";
import type { ApprovalStep } from "@/lib/approvals-data";
import { formatINR } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/my-requests/$id")({
  component: TrackerPage,
  notFoundComponent: () => (
    <div className="p-10 text-center">
      <h2 className="font-serif text-2xl">Request not found</h2>
      <Button asChild className="mt-4">
        <Link to="/my-requests">Back to my requests</Link>
      </Button>
    </div>
  ),
});

const SEVERITY: Record<string, string> = {
  High: "bg-rose-500/15 text-rose-600 border-rose-500/30 dark:text-rose-400",
  Medium: "bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-400",
  Low: "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-400",
};

function TrackerPage() {
  const { id } = Route.useParams();
  const r = getMyRequest(id);
  if (!r) throw notFound();

  return (
    <div className="space-y-5 px-4 pb-10 pt-2 md:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-5">
        <div className="min-w-0 space-y-1">
          <Button asChild variant="ghost" size="sm" className="-ml-2 h-7 gap-1 text-muted-foreground">
            <Link to="/my-requests">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to my requests
            </Link>
          </Button>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h1 className="font-serif text-2xl text-foreground md:text-3xl">{r.project}</h1>
            <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">{r.id}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>{r.category}</span>
            <span aria-hidden>·</span>
            <span>{r.department}</span>
            <span aria-hidden>·</span>
            <span>Submitted {r.submittedOn}</span>
          </div>
        </div>
        <div className="flex items-end gap-3">
          <div className="text-right">
            <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Requested</div>
            <div className="font-serif text-3xl font-semibold tabular-nums text-accent">
              {r.amount > 0 ? formatINR(r.amount) : "—"}
            </div>
          </div>
          <StatusPill status={r.status} />
        </div>
      </div>

      {/* Status banner */}
      <StatusBanner r={r} />

      {/* Timeline */}
      {r.status !== "Draft" && (
        <section className="rounded-xl border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-base">Approval workflow</h2>
            <span className="text-xs text-muted-foreground">{r.currentStageLabel}</span>
          </div>
          <Timeline r={r} />
        </section>
      )}

      {/* Read-only summary */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-serif text-base">Submission summary</h2>
          {r.status === "Approved" && (
            <Badge variant="outline" className="gap-1 border-muted-foreground/30 bg-muted text-muted-foreground">
              <Lock className="h-3 w-3" /> Archived · read-only
            </Badge>
          )}
        </div>

        <Accordion type="multiple" defaultValue={["general", "financial"]} className="space-y-2">
          <AccordionItem value="general" className="rounded-xl border bg-card px-4">
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">General details</AccordionTrigger>
            <AccordionContent>
              <div className="grid gap-4 pb-3 sm:grid-cols-2">
                <Field label="Project name" value={r.project} />
                <Field label="Project ID" value={<span className="font-mono">{r.id}</span>} />
                <Field label="Category" value={r.category} />
                <Field label="Department" value={r.department} />
                <Field label="Project manager" value={r.projectManager} />
                <Field label="Project sponsor" value={r.projectSponsor} />
                <Field label="Start date" value={r.startDate} />
                <Field label="End date" value={r.endDate} />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="justification"
            className={cn(
              "rounded-xl border bg-card px-4",
              r.revisionSection === "justification" && "ring-1 ring-sky-500",
            )}
          >
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Justification
              {r.revisionSection === "justification" && <RevisionTag />}
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4 pb-3">
                <Field label="Strategic pillar" value={<Badge className="bg-accent/15 text-accent border-0">{r.pillar}</Badge>} />
                <Field label="Description" value={<p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{r.description}</p>} />
                <Field label="Business justification" value={<p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{r.justification}</p>} />
                <Field label="Alternatives considered" value={<p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{r.alternatives}</p>} />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="financial"
            className={cn(
              "rounded-xl border bg-card px-4",
              r.revisionSection === "financial" && "ring-1 ring-sky-500",
            )}
          >
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Financial analysis
              {r.revisionSection === "financial" && <RevisionTag />}
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid gap-4 pb-3 lg:grid-cols-[1.4fr_1fr]">
                <div className="overflow-hidden rounded-lg border">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/60 text-[11px] uppercase tracking-wider text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2 text-left font-medium">Description</th>
                        <th className="px-3 py-2 text-left font-medium">Category</th>
                        <th className="px-3 py-2 text-right font-medium">Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {r.costLines.map((l, i) => (
                        <tr key={i} className="border-t">
                          <td className="px-3 py-2">{l.description}</td>
                          <td className="px-3 py-2 text-muted-foreground">{l.category}</td>
                          <td className="px-3 py-2 text-right tabular-nums">{formatINR(l.cost)}</td>
                        </tr>
                      ))}
                      <tr className="border-t bg-muted/40">
                        <td className="px-3 py-2 font-medium" colSpan={2}>Total</td>
                        <td className="px-3 py-2 text-right font-semibold tabular-nums text-accent">{formatINR(r.amount)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <FinancialSnapshotReadOnly s={r} />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="risk"
            className={cn(
              "rounded-xl border bg-card px-4",
              r.revisionSection === "risk" && "ring-1 ring-sky-500",
            )}
          >
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Risk register
              {r.revisionSection === "risk" && <RevisionTag />}
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 pb-3">
                {r.risks.map((rk, i) => (
                  <div key={i} className="rounded-lg border p-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground">{rk.description}</p>
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{rk.category}</p>
                      </div>
                      <Badge variant="outline" className={cn("font-normal", SEVERITY[rk.severity])}>
                        {rk.severity}
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">Mitigation: </span>
                      {rk.mitigation}
                    </p>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="documents"
            className={cn(
              "rounded-xl border bg-card px-4",
              r.revisionSection === "documents" && "ring-1 ring-sky-500",
            )}
          >
            <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
              Documents
              {r.revisionSection === "documents" && <RevisionTag />}
            </AccordionTrigger>
            <AccordionContent>
              <ul className="mt-1 divide-y rounded-lg border">
                {r.documents.map((d) => (
                  <li key={d.name} className="flex items-center gap-3 px-3 py-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-muted">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{d.name}</p>
                      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{d.type} · {d.size}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Download">
                      <Download className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>
    </div>
  );
}

function RevisionTag() {
  return (
    <Badge variant="outline" className="ml-2 border-sky-500/30 bg-sky-500/10 font-normal text-sky-700 dark:text-sky-400">
      Revision requested
    </Badge>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-0.5 text-sm text-foreground">{value}</div>
    </div>
  );
}

function StatusBanner({ r }: { r: MyRequest }) {
  if (r.status === "Revision Requested") {
    return (
      <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="rounded-full bg-sky-500/15 p-2 text-sky-600 dark:text-sky-400">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-serif text-base text-foreground">
                Action required — {r.reviewerName} has requested revisions
              </h3>
              <p className="text-xs text-muted-foreground">
                {r.reviewerRole} · reviewed {r.reviewedOn}
              </p>
              {r.reviewerComment && (
                <blockquote className="mt-2 max-w-3xl border-l-2 border-sky-500/50 bg-background/60 px-3 py-2 text-sm italic text-foreground">
                  "{r.reviewerComment}"
                </blockquote>
              )}
              {r.revisionSection && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Comment relates to the <span className="font-medium text-sky-700 dark:text-sky-400">{r.revisionSection}</span> section — see the highlighted block below.
                </p>
              )}
            </div>
          </div>
          <Button asChild className="bg-sky-600 text-white hover:bg-sky-600/90">
            <Link to="/new-request">
              <Pencil className="h-4 w-4" /> Edit & resubmit
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  if (r.status === "Approved") {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
        <div className="flex items-start gap-3">
          <div className="rounded-full bg-emerald-500/15 p-2 text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-serif text-base text-foreground">Approved & archived</h3>
            <p className="text-xs text-muted-foreground">
              Finally approved on {r.approvedOn} by {r.finalApprover}. This request is now locked.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (r.status === "Rejected") {
    return (
      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4">
        <div className="flex items-start gap-3">
          <div className="rounded-full bg-rose-500/15 p-2 text-rose-600 dark:text-rose-400">
            <XIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-serif text-base text-foreground">
              Rejected by {r.reviewerName}
            </h3>
            <p className="text-xs text-muted-foreground">
              {r.reviewerRole} · {r.rejectedOn}
            </p>
            {r.reviewerComment && (
              <blockquote className="mt-2 max-w-3xl border-l-2 border-rose-500/50 bg-background/60 px-3 py-2 text-sm italic text-foreground">
                "{r.reviewerComment}"
              </blockquote>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (r.status === "Draft") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
        <div>
          <h3 className="font-serif text-base text-foreground">Draft saved</h3>
          <p className="text-xs text-muted-foreground">Continue editing to submit this request for approval.</p>
        </div>
        <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Link to="/new-request">
            <Pencil className="h-4 w-4" /> Continue editing
          </Link>
        </Button>
      </div>
    );
  }

  return null;
}

function Timeline({ r }: { r: MyRequest }) {
  const steps: ApprovalStep[] = r.approvalChain;
  const revisionAt = r.status === "Revision Requested" ? r.currentStep - 1 : -1;

  return (
    <div className="-mx-2 overflow-x-auto">
      <ol className="mx-2 flex min-w-max items-start gap-2">
        {steps.map((s, i) => {
          const isRevision = i === revisionAt && r.status === "Revision Requested";
          const tone = isRevision
            ? "revision"
            : s.status === "completed"
              ? "done"
              : s.status === "current"
                ? "current"
                : "upcoming";
          return (
            <li key={i} className="flex min-w-[180px] flex-1 flex-col items-center text-center">
              <div className="flex w-full items-center">
                <span
                  aria-hidden
                  className={cn(
                    "h-0.5 flex-1",
                    i === 0 ? "opacity-0" : tone === "done" || tone === "revision" || tone === "current" ? "bg-accent/40" : "bg-border",
                  )}
                />
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border-2",
                    tone === "done" && "border-emerald-500 bg-emerald-500 text-white",
                    tone === "current" && "border-amber-500 bg-amber-500/15 text-amber-600 animate-pulse",
                    tone === "revision" && "border-sky-500 bg-sky-500 text-white",
                    tone === "upcoming" && "border-border bg-muted text-muted-foreground",
                  )}
                >
                  {tone === "done" && <Check className="h-4 w-4" />}
                  {tone === "current" && <Clock className="h-4 w-4" />}
                  {tone === "revision" && <RotateCcw className="h-4 w-4" />}
                  {tone === "upcoming" && <span className="text-xs font-semibold">{i + 1}</span>}
                </div>
                <span
                  aria-hidden
                  className={cn(
                    "h-0.5 flex-1",
                    i === steps.length - 1 ? "opacity-0" : tone === "done" ? "bg-emerald-500/40" : "bg-border",
                  )}
                />
              </div>
              <div className="mt-2 px-2">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  {s.role}
                </p>
                <p className="truncate text-sm font-medium text-foreground">{s.name}</p>
                <p
                  className={cn(
                    "mt-0.5 text-[11px]",
                    tone === "done" && "text-emerald-600 dark:text-emerald-400",
                    tone === "current" && "text-amber-600 dark:text-amber-400",
                    tone === "revision" && "text-sky-600 dark:text-sky-400",
                    tone === "upcoming" && "text-muted-foreground",
                  )}
                >
                  {tone === "done" && `Approved · ${s.date ?? ""}`}
                  {tone === "current" && "Awaiting decision"}
                  {tone === "revision" && `Revision requested · ${r.reviewedOn ?? ""}`}
                  {tone === "upcoming" && "Upcoming"}
                </p>
                {tone === "revision" && r.reviewerComment && (
                  <p className="mt-1 line-clamp-3 rounded-md border border-sky-500/30 bg-sky-500/5 px-2 py-1 text-[11px] italic text-foreground">
                    "{r.reviewerComment}"
                  </p>
                )}
              </div>
            </li>
          );
        })}

        {r.status === "Approved" && (
          <li className="flex min-w-[140px] flex-col items-center text-center">
            <div className="flex w-full items-center">
              <span className="h-0.5 flex-1 bg-emerald-500/40" aria-hidden />
              <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-emerald-500 bg-emerald-500 text-white">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2">
              <p className="text-[11px] font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Completed
              </p>
              <p className="text-[11px] text-muted-foreground">{r.approvedOn}</p>
            </div>
          </li>
        )}
      </ol>
    </div>
  );
}