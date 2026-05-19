import { Check, X as XIcon, RotateCcw } from "lucide-react";
import type { ApprovalStep } from "@/lib/approvals-data";
import { cn } from "@/lib/utils";

export function ApprovalChain({ steps }: { steps: ApprovalStep[] }) {
  return (
    <ol className="relative space-y-4">
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={i} className="relative flex gap-3">
            {!last && (
              <span
                aria-hidden
                className={cn(
                  "absolute left-3 top-7 h-[calc(100%-1rem)] w-px",
                  s.status === "completed" ? "bg-emerald-500/40" : "bg-border",
                )}
              />
            )}
            <div
              className={cn(
                "relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold",
                s.status === "completed" &&
                  s.decision === "approved" &&
                  "border-emerald-500 bg-emerald-500 text-white",
                s.status === "completed" &&
                  s.decision === "rejected" &&
                  "border-rose-500 bg-rose-500 text-white",
                s.status === "completed" &&
                  s.decision === "revision" &&
                  "border-sky-500 bg-sky-500 text-white",
                s.status === "current" &&
                  "border-amber-500 bg-amber-500/15 text-amber-600 animate-pulse",
                s.status === "upcoming" && "border-border bg-muted text-muted-foreground",
              )}
            >
              {s.status === "completed" && s.decision === "approved" && (
                <Check className="h-3 w-3" />
              )}
              {s.status === "completed" && s.decision === "rejected" && (
                <XIcon className="h-3 w-3" />
              )}
              {s.status === "completed" && s.decision === "revision" && (
                <RotateCcw className="h-3 w-3" />
              )}
              {s.status === "current" && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />}
              {s.status === "upcoming" && <span>{i + 1}</span>}
            </div>

            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                <p className="text-sm font-medium text-foreground">{s.name}</p>
                {s.date && (
                  <span className="text-[11px] text-muted-foreground">{s.date}</span>
                )}
              </div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                {s.role}
                {s.status === "current" && (
                  <span className="ml-1 normal-case text-amber-600"> · awaiting decision</span>
                )}
              </p>
              {s.comment && (
                <p className="mt-1 rounded-md bg-muted/50 px-2 py-1.5 text-[12px] italic text-muted-foreground">
                  "{s.comment}"
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}