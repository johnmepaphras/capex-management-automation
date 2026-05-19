import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Props {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  trend?: { dir: "up" | "down"; pct: string; label?: string };
  /** Up doesn't always mean good (e.g. cycle time). */
  invertTrend?: boolean;
}

export function KpiCard({ icon: Icon, label, value, sub, trend, invertTrend }: Props) {
  const isGood = trend
    ? invertTrend
      ? trend.dir === "down"
      : trend.dir === "up"
    : true;

  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent/10 text-accent">
            <Icon className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-serif text-3xl leading-none tracking-tight text-foreground">
            {value}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">{sub ?? "\u00a0"}</span>
          {trend && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium",
                isGood
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-rose-500/10 text-rose-600 dark:text-rose-400",
              )}
              title={trend.label ?? "vs last quarter"}
            >
              {trend.dir === "up" ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              {trend.pct}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
