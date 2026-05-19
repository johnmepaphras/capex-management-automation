import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Eye,
  Pencil,
  Plus,
  XCircle,
  FileCheck2,
  Clock,
  FileText,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/shell/page-shell";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { StatusPill } from "@/components/my-requests/status-pill";
import { formatINR } from "@/lib/mock-data";
import {
  myRequests,
  myRequestStats,
  MY_REQUEST_STATUSES,
  type MyRequest,
} from "@/lib/my-requests-data";
import type { SubmissionStatus } from "@/lib/approvals-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/my-requests/")({
  component: MyRequestsPage,
});

type Tab = SubmissionStatus | "all";

function MyRequestsPage() {
  const [tab, setTab] = useState<Tab>("all");
  const stats = myRequestStats();

  const filtered = useMemo(
    () => (tab === "all" ? myRequests : myRequests.filter((r) => r.status === tab)),
    [tab],
  );

  return (
    <PageShell
      title="My Requests"
      description="Track CapEx requests you have submitted across all workflow stages."
      actions={
        <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Link to="/new-request">
            <Plus className="h-4 w-4" /> New request
          </Link>
        </Button>
      }
    >
      {/* Summary strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total submitted" value={stats.total} icon={FileText} tone="default" />
        <StatCard label="Approved" value={stats.approved} icon={FileCheck2} tone="emerald" />
        <StatCard label="Pending" value={stats.pending} icon={Clock} tone="amber" />
        <StatCard label="Revision requested" value={stats.revision} icon={RotateCcw} tone="sky" />
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="space-y-4">
        <TabsList className="flex flex-wrap bg-muted/60">
          {MY_REQUEST_STATUSES.map((s) => (
            <TabsTrigger key={s.value} value={s.value} className="data-[state=active]:bg-background">
              {s.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={tab} className="mt-0">
          {filtered.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-hidden rounded-xl border bg-card md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                      <TableHead className="w-[140px]">Request ID</TableHead>
                      <TableHead>Project</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Submitted</TableHead>
                      <TableHead>Current stage</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                          {r.id}
                        </TableCell>
                        <TableCell className="font-medium text-foreground">{r.project}</TableCell>
                        <TableCell className="text-muted-foreground">{r.category}</TableCell>
                        <TableCell className="text-right font-medium tabular-nums text-accent">
                          {r.amount > 0 ? formatINR(r.amount) : "—"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">{r.submittedOn}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5 text-xs">
                            <StageDot status={r.status} />
                            <span className="text-foreground">{stageLabel(r)}</span>
                          </div>
                        </TableCell>
                        <TableCell><StatusPill status={r.status} /></TableCell>
                        <TableCell className="text-right">
                          <RowActions request={r} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile cards */}
              <div className="space-y-3 md:hidden">
                {filtered.map((r) => (
                  <MobileCard key={r.id} request={r} />
                ))}
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </PageShell>
  );
}

function StatCard({
  label, value, icon: Icon, tone,
}: {
  label: string;
  value: number;
  icon: typeof Plus;
  tone: "default" | "emerald" | "amber" | "sky";
}) {
  const toneCls = {
    default: "text-foreground",
    emerald: "text-emerald-600 dark:text-emerald-400",
    amber: "text-amber-600 dark:text-amber-400",
    sky: "text-sky-600 dark:text-sky-400",
  }[tone];
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        <Icon className={cn("h-3.5 w-3.5", toneCls)} /> {label}
      </div>
      <div className={cn("mt-1 font-serif text-3xl tabular-nums", toneCls)}>{value}</div>
    </div>
  );
}

function StageDot({ status }: { status: SubmissionStatus }) {
  const cls = {
    Draft: "bg-muted-foreground/60",
    Pending: "bg-amber-500",
    Approved: "bg-emerald-500",
    Rejected: "bg-rose-500",
    "Revision Requested": "bg-sky-500",
  }[status];
  return <span className={cn("h-1.5 w-1.5 rounded-full", cls)} />;
}

function stageLabel(r: MyRequest) {
  if (r.status === "Draft") return "Draft";
  if (r.status === "Approved") return "Completed";
  if (r.status === "Rejected") return "Closed";
  if (r.status === "Revision Requested") return `Awaiting requestor`;
  return r.approvalChain[r.currentStep - 1]?.role ?? r.currentStageLabel;
}

function RowActions({ request: r }: { request: MyRequest }) {
  const canEdit = r.status === "Draft" || r.status === "Revision Requested";
  const canWithdraw = r.status === "Pending";
  return (
    <div className="flex justify-end gap-1">
      <Button asChild variant="ghost" size="sm" className="h-8 px-2">
        <Link to="/my-requests/$id" params={{ id: r.id }}>
          <Eye className="h-4 w-4" /> View
        </Link>
      </Button>
      {canEdit && (
        <Button asChild variant="ghost" size="sm" className="h-8 px-2 text-sky-600 hover:text-sky-700 dark:text-sky-400">
          <Link to="/new-request">
            <Pencil className="h-4 w-4" /> Edit
          </Link>
        </Button>
      )}
      {canWithdraw && <WithdrawButton id={r.id} project={r.project} />}
    </div>
  );
}

function WithdrawButton({ id, project }: { id: string; project: string }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 px-2 text-rose-600 hover:text-rose-700 dark:text-rose-400">
          <XCircle className="h-4 w-4" /> Withdraw
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="font-serif">Withdraw this request?</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-2 text-sm">
              <p>This will pull <span className="font-medium text-foreground">{project}</span> ({id}) out of the approval queue.</p>
              <p className="text-xs text-muted-foreground">
                You will be able to re-create or duplicate the request later. Approvers will be notified that the request has been withdrawn.
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep request</AlertDialogCancel>
          <AlertDialogAction
            className="bg-rose-600 text-white hover:bg-rose-600/90"
            onClick={() => toast.success(`Withdrawn — ${id}`, { description: project })}
          >
            Withdraw
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function MobileCard({ request: r }: { request: MyRequest }) {
  return (
    <Link
      to="/my-requests/$id"
      params={{ id: r.id }}
      className="block rounded-xl border bg-card p-4 shadow-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{r.id}</p>
          <p className="truncate font-medium text-foreground">{r.project}</p>
          <p className="text-xs text-muted-foreground">{r.category} · Submitted {r.submittedOn}</p>
        </div>
        <StatusPill status={r.status} />
      </div>
      <div className="mt-3 flex items-end justify-between">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <StageDot status={r.status} /> {stageLabel(r)}
        </div>
        <div className="font-serif text-lg font-semibold tabular-nums text-accent">
          {r.amount > 0 ? formatINR(r.amount) : "—"}
        </div>
      </div>
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="grid place-items-center rounded-xl border border-dashed bg-muted/30 px-6 py-16 text-center">
      <p className="text-sm font-medium text-foreground">Nothing to show</p>
      <p className="mt-1 text-xs text-muted-foreground">No requests in this status yet.</p>
    </div>
  );
}