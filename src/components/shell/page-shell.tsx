import type { ReactNode } from "react";

interface Props {
  title: string;
  description?: string;
  actions?: ReactNode;
  children?: ReactNode;
}

export function PageShell({ title, description, actions, children }: Props) {
  return (
    <div className="space-y-6 px-4 pb-10 pt-2 md:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-5">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl text-foreground">{title}</h1>
          {description && (
            <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {children ?? (
        <div className="grid place-items-center rounded-xl border border-dashed bg-muted/30 px-6 py-20 text-center">
          <div className="max-w-md space-y-2">
            <p className="text-sm font-medium text-foreground">Coming up next</p>
            <p className="text-xs text-muted-foreground">
              This screen is a placeholder shell. We'll wire it up in the next iteration.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
