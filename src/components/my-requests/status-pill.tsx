import { Badge } from "@/components/ui/badge";
import type { SubmissionStatus } from "@/lib/approvals-data";
import { cn } from "@/lib/utils";

const MAP: Record<SubmissionStatus, { label: string; cls: string }> = {
  Draft: { label: "Draft", cls: "border-muted-foreground/30 bg-muted text-muted-foreground" },
  Pending: { label: "Pending", cls: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400" },
  Approved: { label: "Approved", cls: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" },
  Rejected: { label: "Rejected", cls: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-400" },
  "Revision Requested": { label: "Revision", cls: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400" },
};

export function StatusPill({ status }: { status: SubmissionStatus }) {
  const m = MAP[status];
  return (
    <Badge variant="outline" className={cn("font-normal", m.cls)}>
      {m.label}
    </Badge>
  );
}