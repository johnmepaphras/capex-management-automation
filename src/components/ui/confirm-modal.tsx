import { useEffect, useState, type ReactNode } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  Send,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Undo2,
  type LucideIcon,
} from "lucide-react";

export type ConfirmKind =
  | "submit"
  | "approve"
  | "reject"
  | "revision"
  | "withdraw";

interface KindConfig {
  title: string;
  description: string;
  confirmLabel: string;
  icon: LucideIcon;
  tone: string; // bg of icon chip
  confirmClass: string; // button class
  commentRequired: boolean;
  commentLabel?: string;
}

const KIND: Record<ConfirmKind, KindConfig> = {
  submit: {
    title: "Submit request for approval?",
    description:
      "Once submitted, your request enters the approval chain and can only be edited if revisions are requested.",
    confirmLabel: "Submit Request",
    icon: Send,
    tone: "bg-accent/15 text-accent",
    confirmClass: "bg-accent text-accent-foreground hover:bg-accent/90",
    commentRequired: false,
  },
  approve: {
    title: "Approve this submission?",
    description:
      "This will record your approval and forward the request to the next tier in the approval chain.",
    confirmLabel: "Approve",
    icon: CheckCircle2,
    tone: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
    confirmClass: "bg-emerald-600 text-white hover:bg-emerald-600/90",
    commentRequired: false,
    commentLabel: "Approval note (optional)",
  },
  reject: {
    title: "Reject this submission?",
    description:
      "Rejection is final. The requestor will be notified and the request will be archived.",
    confirmLabel: "Reject Submission",
    icon: XCircle,
    tone: "bg-destructive/15 text-destructive",
    confirmClass: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
    commentRequired: true,
    commentLabel: "Reason for rejection",
  },
  revision: {
    title: "Request revisions?",
    description:
      "The submission will be sent back to the requestor with your comments. They can edit and resubmit.",
    confirmLabel: "Request Revision",
    icon: RefreshCw,
    tone: "bg-blue-500/15 text-blue-600 dark:text-blue-300",
    confirmClass: "bg-blue-600 text-white hover:bg-blue-600/90",
    commentRequired: true,
    commentLabel: "What needs revision?",
  },
  withdraw: {
    title: "Withdraw this request?",
    description:
      "The request will be removed from the active queue. You can re-submit later as a new request.",
    confirmLabel: "Withdraw",
    icon: Undo2,
    tone: "bg-muted text-muted-foreground",
    confirmClass: "bg-foreground text-background hover:bg-foreground/90",
    commentRequired: false,
  },
};

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  kind: ConfirmKind;
  summary?: ReactNode;
  onConfirm: (comment?: string) => void;
}

const MIN_COMMENT = 5;

export function ConfirmModal({ open, onOpenChange, kind, summary, onConfirm }: Props) {
  const cfg = KIND[kind];
  const Icon = cfg.icon;
  const showComment = cfg.commentRequired || kind === "approve";
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (!open) setComment("");
  }, [open]);

  const disabled = cfg.commentRequired && comment.trim().length < MIN_COMMENT;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-start gap-3">
            <div className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full", cfg.tone)}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <AlertDialogTitle>{cfg.title}</AlertDialogTitle>
              <AlertDialogDescription>{cfg.description}</AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>

        {summary && (
          <div className="rounded-md border bg-muted/30 p-3 text-sm">{summary}</div>
        )}

        {showComment && (
          <div className="space-y-1.5">
            <Label className="text-xs">
              {cfg.commentLabel}
              {cfg.commentRequired && <span className="text-destructive"> *</span>}
            </Label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={cfg.commentRequired ? "At least 5 characters…" : "Add a note for the audit log"}
              rows={3}
            />
            {cfg.commentRequired && (
              <p className="text-[11px] text-muted-foreground">
                {comment.trim().length}/{MIN_COMMENT} min characters
              </p>
            )}
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={disabled}
            onClick={(e) => {
              if (disabled) {
                e.preventDefault();
                return;
              }
              onConfirm(comment.trim() || undefined);
            }}
            className={cfg.confirmClass}
          >
            {cfg.confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}