import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { PageShell } from "@/components/shell/page-shell";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SubmissionCard } from "@/components/approvals/submission-card";
import {
  AMOUNT_RANGES,
  DATE_RANGES,
  DEPARTMENT_OPTIONS,
  SORT_OPTIONS,
  submissions,
  type SortOption,
  type Submission,
} from "@/lib/approvals-data";

export const Route = createFileRoute("/_authenticated/approvals/")({
  component: ApprovalsQueue,
});

type Tab = "pending" | "all" | "completed";

function ApprovalsQueue() {
  const [tab, setTab] = useState<Tab>("pending");
  const [q, setQ] = useState("");
  const [dept, setDept] = useState<string>("All Departments");
  const [amountIdx, setAmountIdx] = useState<string>("0");
  const [dateIdx, setDateIdx] = useState<string>("0");
  const [sort, setSort] = useState<SortOption>("oldest");

  const pendingCount = submissions.filter((s) => s.status === "Pending").length;
  const completedCount = submissions.filter(
    (s) => s.status === "Approved" || s.status === "Rejected",
  ).length;

  const filtered = useMemo(() => {
    const byTab = (s: Submission) => {
      if (tab === "pending") return s.status === "Pending";
      if (tab === "completed") return s.status === "Approved" || s.status === "Rejected";
      return true;
    };
    const range = AMOUNT_RANGES[Number(amountIdx)];
    const dateRange = DATE_RANGES[Number(dateIdx)];
    const ql = q.trim().toLowerCase();

    let list = submissions.filter((s) => {
      if (!byTab(s)) return false;
      if (dept !== "All Departments" && s.department !== dept) return false;
      if (s.amount < range.min || s.amount > range.max) return false;
      if (Number.isFinite(dateRange.days) && s.daysWaiting > dateRange.days) return false;
      if (
        ql &&
        !s.project.toLowerCase().includes(ql) &&
        !s.id.toLowerCase().includes(ql)
      )
        return false;
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sort === "oldest") return b.daysWaiting - a.daysWaiting;
      if (sort === "newest") return a.daysWaiting - b.daysWaiting;
      return b.amount - a.amount;
    });

    return list;
  }, [tab, q, dept, amountIdx, dateIdx, sort]);

  return (
    <PageShell
      title="Approvals"
      description="Items awaiting your review, decision or financial sign-off."
      actions={
        <Badge className="gap-1.5 bg-accent/15 text-accent border-0 px-2.5 py-1 text-xs font-semibold">
          {pendingCount} pending
        </Badge>
      }
    >
      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="space-y-4">
        <TabsList className="bg-muted/60">
          <TabsTrigger value="pending" className="data-[state=active]:bg-background">
            Pending
            <Badge variant="secondary" className="ml-1.5 h-4 px-1.5 text-[10px]">
              {pendingCount}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="all" className="data-[state=active]:bg-background">
            All submissions
          </TabsTrigger>
          <TabsTrigger value="completed" className="data-[state=active]:bg-background">
            Completed
            <Badge variant="secondary" className="ml-1.5 h-4 px-1.5 text-[10px]">
              {completedCount}
            </Badge>
          </TabsTrigger>
        </TabsList>

        {/* Filter bar */}
        <div className="grid gap-2 rounded-xl border bg-card p-3 md:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search project name or ID…"
              className="h-9 pl-9"
            />
          </div>
          <Select value={dept} onValueChange={setDept}>
            <SelectTrigger className="h-9"><SelectValue placeholder="Department" /></SelectTrigger>
            <SelectContent>
              {DEPARTMENT_OPTIONS.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={amountIdx} onValueChange={setAmountIdx}>
            <SelectTrigger className="h-9"><SelectValue placeholder="Amount" /></SelectTrigger>
            <SelectContent>
              {AMOUNT_RANGES.map((r, i) => (
                <SelectItem key={r.label} value={String(i)}>{r.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={dateIdx} onValueChange={setDateIdx}>
            <SelectTrigger className="h-9"><SelectValue placeholder="Date range" /></SelectTrigger>
            <SelectContent>
              {DATE_RANGES.map((r, i) => (
                <SelectItem key={r.label} value={String(i)}>{r.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
            <SelectTrigger className="h-9"><SelectValue placeholder="Sort" /></SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <TabsContent value={tab} className="mt-0">
          {filtered.length === 0 ? (
            <div className="grid place-items-center rounded-xl border border-dashed bg-muted/30 px-6 py-16 text-center">
              <p className="text-sm font-medium text-foreground">Nothing here</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try widening the filters or switching tabs.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((s) => (
                <SubmissionCard key={s.id} s={s} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </PageShell>
  );
}