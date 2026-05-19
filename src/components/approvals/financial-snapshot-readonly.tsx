import { TrendingUp, Wallet, Timer } from "lucide-react";
import type { Submission } from "@/lib/approvals-data";
import { formatINR } from "@/lib/mock-data";

function formatYears(y: number) {
  if (!Number.isFinite(y) || y <= 0) return "—";
  const whole = Math.floor(y);
  const months = Math.round((y - whole) * 12);
  if (whole === 0) return `${months} mo`;
  if (months === 0) return `${whole} yr`;
  return `${whole} yr ${months} mo`;
}

export function FinancialSnapshotReadOnly({ s }: { s: Submission }) {
  const rows = [
    { icon: TrendingUp, label: "Return on Investment", value: `${s.roi.toFixed(1)}%`, note: `over ${s.usefulLife} years` },
    { icon: Wallet, label: "Net Present Value", value: formatINR(s.npv), note: `@ ${s.discountRate}% discount rate` },
    { icon: Timer, label: "Payback Period", value: formatYears(s.paybackYears), note: `net annual: ${formatINR(s.annualSavings - s.opexImpact)}` },
  ];
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div key={r.label} className="rounded-lg border bg-background p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            <r.icon className="h-3 w-3" /> {r.label}
          </div>
          <div className="mt-0.5 font-serif text-xl font-semibold tabular-nums text-accent">
            {r.value}
          </div>
          <div className="text-[11px] text-muted-foreground">{r.note}</div>
        </div>
      ))}
    </div>
  );
}