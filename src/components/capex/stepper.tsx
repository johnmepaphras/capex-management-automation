import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { STEPS } from "@/lib/capex-form";

interface Props {
  current: number;
  completed: Set<number>;
  onJump?: (step: number) => void;
}

export function Stepper({ current, completed, onJump }: Props) {
  return (
    <ol className="flex w-full items-start justify-between gap-1 sm:gap-2">
      {STEPS.map((s, i) => {
        const isCompleted = completed.has(s.id);
        const isActive = current === s.id;
        const canJump = onJump && (isCompleted || s.id < current);
        const isLast = i === STEPS.length - 1;

        return (
          <li key={s.id} className="flex flex-1 items-start gap-0">
            <button
              type="button"
              disabled={!canJump}
              onClick={() => canJump && onJump?.(s.id)}
              className={cn(
                "group flex flex-col items-center gap-2 text-center",
                canJump ? "cursor-pointer" : "cursor-default",
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                  isActive &&
                    "border-accent bg-accent text-accent-foreground ring-4 ring-accent/15",
                  isCompleted && !isActive &&
                    "border-accent/60 bg-accent/15 text-accent",
                  !isActive && !isCompleted &&
                    "border-border bg-background text-muted-foreground",
                )}
              >
                {isCompleted ? <Check className="h-4 w-4" /> : s.id}
              </span>
              <span
                className={cn(
                  "text-[11px] font-medium leading-tight sm:text-xs",
                  isActive
                    ? "text-foreground"
                    : isCompleted
                      ? "text-foreground/80"
                      : "text-muted-foreground",
                )}
              >
                {s.label}
              </span>
            </button>
            {!isLast && (
              <div
                className={cn(
                  "mx-1 mt-[18px] h-px flex-1 transition-colors sm:mx-2",
                  isCompleted ? "bg-accent/50" : "bg-border",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
