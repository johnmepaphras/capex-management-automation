import { Link } from "@tanstack/react-router";
import { Clock, TrendingUp, Wallet, Timer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/mock-data";
import type { Submission } from "@/lib/approvals-data";
import { cn } from "@/lib/utils";

const STATUS_BAR: Record<Submission["status"], string> = {
  Draft: "bg-muted-foreground",
  Pending: "bg-amber-500",
  Approved: "bg-emerald-500",
  Rejected: "bg-rose-500",
  "Revision Requested": "bg-sky-500",
};

function formatYears(y: number) {
  if (!Number.isFinite(y) || y <= 0) return "—";
  const whole = Math.floor(y);
  const months = Math.round((y - whole) * 12);
  if (whole === 0) return `${months} mo`;
  if (months === 0) return `${whole}y`;
  return `${whole}y ${months}m`;
}

function formatNpv(n: number) {
  if (!Number.isFinite(n)) return "—";
  return formatINR(n);
}

export function SubmissionCard({ s }: { s: Submission }) {
  const overdue = s.daysWaiting > 3;
  const pct = (s.currentStep / s.totalSteps) * 100;

  return (
    <div className="group relative overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md">
      <div className={cn("absolute inset-y-0 left-0 w-1", STATUS_BAR[s.status])} />

      <div className="grid gap-4 p-5 pl-6 md:grid-cols-[1fr_auto] md:items-start">
        {/* Main */}
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3 className="truncate font-serif text-lg leading-tight text-foreground">
              {s.project}
            </h3>
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {s.id}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">{s.requestor}</span>
            <span aria-hidden>·</span>
            <span>{s.department}</span>
            <span aria-hidden>·</span>
            <span>Submitted {s.submittedOn}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="outline" className="gap-1 border-muted-foreground/20 bg-background font-normal">
              <TrendingUp className="h-3 w-3 text-accent" /> ROI {s.roi.toFixed(1)}%
            </Badge>
            <Badge variant="outline" className="gap-1 border-muted-foreground/20 bg-background font-normal">
              <Wallet className="h-3 w-3 text-accent" /> NPV {formatNpv(s.npv)}
            </Badge>
            <Badge variant="outline" className="gap-1 border-muted-foreground/20 bg-background font-normal">
              <Timer className="h-3 w-3 text-accent" /> Payback {formatYears(s.paybackYears)}
            </Badge>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium uppercase tracking-wider text-muted-foreground">
                {s.currentStageLabel}
              </span>
              <span className="text-muted-foreground">{Math.round(pct)}%</span>
            </div>
            <div className="flex items-center gap-1">
              {Array.from({ length: s.totalSteps }).map((_, i) => {
                const done = i < s.currentStep - 1;
                const cur = i === s.currentStep - 1;
                return (
                  <div
                    key={i}
                    className={cn(
                      "h-1.5 flex-1 rounded-full",
                      done && "bg-emerald-500",
                      cur && "bg-accent",
                      !done && !cur && "bg-muted",
                    )}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: amount + actions */}
        <div className="flex flex-col items-start gap-3 md:items-end">
          <div className="text-right">
            <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Requested
            </div>
            <div className="font-serif text-2xl font-semibold tabular-nums text-accent">
              {formatINR(s.amount)}
            </div>
          </div>

          <Badge
            variant="outline"
            className={cn(
              "gap-1 font-normal",
              overdue
                ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
            )}
          >
            <Clock className="h-3 w-3" />
            {s.daysWaiting === 0
              ? "Just now"
              : `${s.daysWaiting} day${s.daysWaiting === 1 ? "" : "s"} waiting`}
          </Badge>

          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/approvals/$id" params={{ id: s.id }} search={{ mode: "view" }}>
                View only
              </Link>
            </Button>
            <Button asChild size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Link to="/approvals/$id" params={{ id: s.id }} search={{ mode: "review" }}>
                Review & decide
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}