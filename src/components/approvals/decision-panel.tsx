import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Check, RotateCcw, X as XIcon, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import type { Submission } from "@/lib/approvals-data";
import { cn } from "@/lib/utils";

type Decision = "approve" | "revision" | "reject";

const DECISIONS: Record<Decision, { label: string; description: string; tone: string; icon: typeof Check }> = {
  approve: {
    label: "Approve",
    description: "This will pass the request to the next approver in the chain.",
    tone: "emerald",
    icon: Check,
  },
  revision: {
    label: "Request revision",
    description: "The requestor will receive your comments and may resubmit.",
    tone: "sky",
    icon: RotateCcw,
  },
  reject: {
    label: "Reject",
    description: "This permanently closes the request. The requestor will be notified.",
    tone: "rose",
    icon: XIcon,
  },
};

export function DecisionPanel({ submission, readOnly }: { submission: Submission; readOnly?: boolean }) {
  const navigate = useNavigate();
  const [decision, setDecision] = useState<Decision | null>(null);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (readOnly) {
    return (
      <div className="rounded-lg border border-dashed bg-muted/30 p-4 text-center">
        <p className="text-xs text-muted-foreground">
          You are viewing this request in read-only mode. Switch to <span className="font-medium text-foreground">Review & decide</span> to take action.
        </p>
      </div>
    );
  }

  const requiresComment = decision === "revision" || decision === "reject";
  const trimmed = comment.trim();
  const canSubmit = decision !== null && (!requiresComment || trimmed.length >= 5);

  function attemptSubmit() {
    if (!decision) {
      setError("Pick a decision to continue.");
      return;
    }
    if (requiresComment && trimmed.length < 5) {
      setError("A short reason is required for this decision.");
      return;
    }
    setError(null);
    setConfirmOpen(true);
  }

  function confirmSubmit() {
    if (!decision) return;
    const labels: Record<Decision, string> = {
      approve: "Approved",
      revision: "Revision requested",
      reject: "Rejected",
    };
    toast.success(`${labels[decision]} — ${submission.id}`, {
      description: `${submission.project} · decision recorded.`,
    });
    setConfirmOpen(false);
    setTimeout(() => navigate({ to: "/approvals" }), 400);
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Your decision
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Acting as <span className="font-medium text-foreground">{submission.approvalChain[submission.currentStep - 1]?.name}</span> · {submission.approvalChain[submission.currentStep - 1]?.role}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {(Object.keys(DECISIONS) as Decision[]).map((d) => {
          const meta = DECISIONS[d];
          const Icon = meta.icon;
          const active = decision === d;
          return (
            <button
              key={d}
              type="button"
              onClick={() => {
                setDecision(d);
                setError(null);
              }}
              className={cn(
                "flex flex-col items-center gap-1 rounded-lg border px-2 py-2.5 text-[11px] font-medium transition-colors",
                !active && "border-border bg-background hover:bg-muted/50 text-foreground",
                active && meta.tone === "emerald" && "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
                active && meta.tone === "sky" && "border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-400",
                active && meta.tone === "rose" && "border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-400",
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="text-center leading-tight">{meta.label}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="decision-comment" className="text-xs">
          Comment{" "}
          {requiresComment ? (
            <span className="text-rose-500">*</span>
          ) : (
            <span className="text-muted-foreground">(optional)</span>
          )}
        </Label>
        <Textarea
          id="decision-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={
            decision === "reject"
              ? "Explain why this request is being rejected…"
              : decision === "revision"
                ? "List the changes the requestor should make…"
                : "Add any notes for the audit trail…"
          }
          className="min-h-24 text-sm"
        />
      </div>

      {error && (
        <div className="flex items-start gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-700 dark:text-rose-400">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Button
        type="button"
        onClick={attemptSubmit}
        disabled={!canSubmit}
        className={cn(
          "w-full",
          decision === "approve" && "bg-emerald-600 text-white hover:bg-emerald-600/90",
          decision === "revision" && "bg-sky-600 text-white hover:bg-sky-600/90",
          decision === "reject" && "bg-rose-600 text-white hover:bg-rose-600/90",
          !decision && "bg-accent text-accent-foreground hover:bg-accent/90",
        )}
      >
        {decision ? `Submit ${DECISIONS[decision].label.toLowerCase()}` : "Submit decision"}
      </Button>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif">
              Confirm: {decision ? DECISIONS[decision].label : "—"}
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2 text-sm">
                <p>{decision && DECISIONS[decision].description}</p>
                <div className="rounded-md border bg-muted/40 p-3 text-xs">
                  <div className="font-medium text-foreground">{submission.project}</div>
                  <div className="mt-0.5 text-muted-foreground">
                    {submission.id} · {submission.requestor} · {submission.department}
                  </div>
                  {trimmed && (
                    <div className="mt-2 border-t pt-2 italic text-muted-foreground">
                      "{trimmed}"
                    </div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  This action is recorded in the audit trail and cannot be undone.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmSubmit}
              className={cn(
                decision === "approve" && "bg-emerald-600 text-white hover:bg-emerald-600/90",
                decision === "revision" && "bg-sky-600 text-white hover:bg-sky-600/90",
                decision === "reject" && "bg-rose-600 text-white hover:bg-rose-600/90",
              )}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}