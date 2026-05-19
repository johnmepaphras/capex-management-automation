import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { ChevronDown, Flag, Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  calcAll,
  formatINR,
  formatPct,
  formatYears,
  type CalcInputs,
} from "@/lib/capex-calc";
import type { CapexFormValues } from "@/lib/capex-form";
import { formatCompactINR } from "@/lib/capex-form";
import { cn } from "@/lib/utils";

function MetricBlock({
  title,
  display,
  formula,
  note,
  details,
  overrideEnabled,
  onToggleOverride,
  overrideValue,
  onOverrideChange,
  overrideSuffix,
}: {
  title: string;
  display: string;
  formula: React.ReactNode;
  note: string;
  details?: React.ReactNode;
  overrideEnabled: boolean;
  onToggleOverride: (v: boolean) => void;
  overrideValue: number | undefined;
  onOverrideChange: (n: number | undefined) => void;
  overrideSuffix?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border bg-background p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{title}</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-serif text-2xl font-semibold text-accent tabular-nums">{display}</span>
            {overrideEnabled && (
              <span title="Manually overridden" className="inline-flex items-center text-amber-500">
                <Flag className="h-3.5 w-3.5 fill-amber-500/30" />
              </span>
            )}
          </div>
        </div>
      </div>

      <Collapsible open={open} onOpenChange={setOpen} className="mt-3">
        <CollapsibleTrigger asChild>
          <button type="button" className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground">
            <Info className="h-3 w-3" /> How this is calculated
            <ChevronDown className={cn("h-3 w-3 transition-transform", open && "rotate-180")} />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-2 space-y-2">
          <div className="rounded-md border bg-muted/40 p-2 font-mono text-[11px] leading-relaxed text-foreground">
            {formula}
          </div>
          {details}
        </CollapsibleContent>
      </Collapsible>

      <p className="mt-2 text-[11px] italic text-muted-foreground">{note}</p>

      <div className="mt-3 flex items-center justify-between rounded-md border bg-muted/30 px-2.5 py-1.5">
        <Label htmlFor={`ov-${title}`} className="text-[11px] font-normal text-muted-foreground">
          Manually Override
        </Label>
        <Switch
          id={`ov-${title}`}
          checked={overrideEnabled}
          onCheckedChange={onToggleOverride}
        />
      </div>
      {overrideEnabled && (
        <div className="mt-2 flex items-center gap-2">
          <Input
            type="number"
            step="0.01"
            value={overrideValue ?? ""}
            onChange={(e) => {
              const v = e.target.value;
              onOverrideChange(v === "" ? undefined : Number(v));
            }}
            placeholder="Override value"
            className="h-8 text-sm"
          />
          {overrideSuffix && <span className="text-xs text-muted-foreground">{overrideSuffix}</span>}
        </div>
      )}
    </div>
  );
}

function SnapshotBody() {
  const { watch, setValue } = useFormContext<CapexFormValues>();

  const inputs: CalcInputs = {
    capex: Number(watch("totalAmount")) || 0,
    annualSavings: Number(watch("annualSavings")) || 0,
    opexImpact: Number(watch("opexImpact")) || 0,
    usefulLife: Number(watch("usefulLife")) || 0,
    discountRate: Number(watch("discountRate")) || 0,
  };
  const r = calcAll(inputs);

  const roiOverride = watch("roiOverride" as any) as number | undefined;
  const npvOverride = watch("npvOverride" as any) as number | undefined;
  const paybackOverride = watch("paybackOverride" as any) as number | undefined;

  const finalRoi = roiOverride !== undefined ? roiOverride : r.roiPct;
  const finalNpv = npvOverride !== undefined ? npvOverride : r.npv;
  const finalPayback = paybackOverride !== undefined ? paybackOverride : r.paybackYears;

  if (!r.hasInputs) {
    return (
      <div className="rounded-lg border border-dashed bg-muted/20 p-6 text-center">
        <p className="text-xs text-muted-foreground">
          Enter the requested amount, annual savings and useful life to see ROI, NPV and Payback in real time.
        </p>
      </div>
    );
  }

  const net = r.netAnnual;

  return (
    <div className="space-y-3">
      <MetricBlock
        title="Return on Investment"
        display={formatPct(finalRoi)}
        formula={
          <span>
            ((₹{formatCompactINR(net * inputs.usefulLife).replace("₹", "")} − ₹{formatCompactINR(inputs.capex).replace("₹", "")}) ÷ ₹{formatCompactINR(inputs.capex).replace("₹", "")}) × 100
            <br />
            = {formatPct(r.roiPct)}
          </span>
        }
        note="Typical for Equipment investments: 80–150% over useful life."
        overrideEnabled={roiOverride !== undefined}
        onToggleOverride={(v) =>
          setValue("roiOverride" as any, v ? (r.roiPct ?? 0) : (undefined as any), { shouldDirty: true })
        }
        overrideValue={roiOverride}
        onOverrideChange={(n) => setValue("roiOverride" as any, n as any, { shouldDirty: true })}
        overrideSuffix="%"
      />

      <MetricBlock
        title="Net Present Value (NPV)"
        display={formatINR(finalNpv)}
        formula={
          <span>
            NPV = −Capex + Σ (Net CF<sub>y</sub> ÷ (1 + {inputs.discountRate}%)<sup>y</sup>)
          </span>
        }
        details={
          <div className="max-h-44 overflow-auto rounded-md border">
            <table className="w-full text-[11px]">
              <thead className="sticky top-0 bg-muted/60 text-muted-foreground">
                <tr>
                  <th className="px-2 py-1 text-left">Yr</th>
                  <th className="px-2 py-1 text-right">Cash Flow</th>
                  <th className="px-2 py-1 text-right">Discounted</th>
                  <th className="px-2 py-1 text-right">Cumulative</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {r.npvYears.map((y) => (
                  <tr key={y.year} className="border-t">
                    <td className="px-2 py-1">{y.year}</td>
                    <td className="px-2 py-1 text-right tabular-nums">{formatCompactINR(y.cashFlow)}</td>
                    <td className="px-2 py-1 text-right tabular-nums">{formatCompactINR(y.discounted)}</td>
                    <td className={cn("px-2 py-1 text-right tabular-nums", y.cumulative >= 0 ? "text-emerald-600" : "text-rose-600")}>
                      {formatCompactINR(y.cumulative)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        }
        note="Positive NPV means the project creates value at the chosen discount rate."
        overrideEnabled={npvOverride !== undefined}
        onToggleOverride={(v) =>
          setValue("npvOverride" as any, v ? (r.npv ?? 0) : (undefined as any), { shouldDirty: true })
        }
        overrideValue={npvOverride}
        onOverrideChange={(n) => setValue("npvOverride" as any, n as any, { shouldDirty: true })}
        overrideSuffix="₹"
      />

      <MetricBlock
        title="Payback Period"
        display={formatYears(finalPayback)}
        formula={
          <span>
            Capex ÷ Net Annual CF
            <br />
            ₹{formatCompactINR(inputs.capex).replace("₹", "")} ÷ ₹{formatCompactINR(net).replace("₹", "")} / yr
            <br />
            = {formatYears(r.paybackYears)}
          </span>
        }
        note="Typical for Equipment investments: 3–5 year payback."
        overrideEnabled={paybackOverride !== undefined}
        onToggleOverride={(v) =>
          setValue("paybackOverride" as any, v ? (r.paybackYears ?? 0) : (undefined as any), { shouldDirty: true })
        }
        overrideValue={paybackOverride}
        onOverrideChange={(n) => setValue("paybackOverride" as any, n as any, { shouldDirty: true })}
        overrideSuffix="years"
      />
    </div>
  );
}

export function FinancialSnapshot() {
  return (
    <>
      {/* Desktop / tablet: sticky right column */}
      <aside className="sticky top-4 hidden lg:block">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-serif text-base text-foreground">Financial Snapshot</h3>
            <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-accent">
              Live
            </span>
          </div>
          <SnapshotBody />
        </div>
      </aside>

      {/* Mobile: drawer */}
      <div className="fixed bottom-4 right-4 z-30 lg:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button className="gap-1.5 rounded-full bg-accent text-accent-foreground shadow-lg hover:bg-accent/90">
              <Info className="h-4 w-4" /> Financial Snapshot
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
            <SheetHeader>
              <SheetTitle className="font-serif">Financial Snapshot</SheetTitle>
            </SheetHeader>
            <div className="mt-4">
              <SnapshotBody />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}

// re-exported icon to satisfy unused-import lint if needed
export { X as _X };