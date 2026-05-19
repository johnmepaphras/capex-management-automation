import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field, FieldError, FieldLabel } from "./field";
import {
  RISK_CATEGORIES,
  RISK_SEVERITIES,
  type CapexFormValues,
  type RiskSeverity,
} from "@/lib/capex-form";
import { cn } from "@/lib/utils";

const SEVERITY_DOT: Record<RiskSeverity, string> = {
  High: "bg-rose-500",
  Medium: "bg-amber-500",
  Low: "bg-emerald-500",
};

const SEVERITY_PILL: Record<RiskSeverity, string> = {
  High: "bg-rose-500/10 text-rose-600 border-rose-500/20 dark:text-rose-400",
  Medium: "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400",
  Low: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400",
};

export function Step4Risks() {
  const {
    control,
    register,
    watch,
    formState: { errors },
  } = useFormContext<CapexFormValues>();

  const { fields, append, remove } = useFieldArray({ control, name: "risks" });
  const risks = watch("risks") ?? [];

  const counts = risks.reduce(
    (acc, r) => {
      if (r?.severity && acc[r.severity as RiskSeverity] !== undefined) {
        acc[r.severity as RiskSeverity]++;
      }
      return acc;
    },
    { High: 0, Medium: 0, Low: 0 } as Record<RiskSeverity, number>,
  );

  const rootError = (errors.risks as any)?.message as string | undefined;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-foreground">Risk Register</h3>
        <p className="text-xs text-muted-foreground">
          Identify the key risks for this project and define mitigation plans.
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border">
        <div className="hidden grid-cols-[1.4fr,0.9fr,0.8fr,1.6fr,auto] gap-3 border-b bg-muted/40 px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground md:grid">
          <div>Risk Description</div>
          <div>Category</div>
          <div>Severity</div>
          <div>Mitigation Plan</div>
          <div />
        </div>
        <div className="divide-y">
          {fields.map((f, idx) => {
            const rowErr = (errors.risks as any)?.[idx] ?? {};
            const severity = risks[idx]?.severity as RiskSeverity | undefined;
            return (
              <div
                key={f.id}
                className="grid grid-cols-1 gap-3 px-4 py-3 md:grid-cols-[1.4fr,0.9fr,0.8fr,1.6fr,auto] md:items-start"
              >
                <Field>
                  <FieldLabel htmlFor={`risk-desc-${idx}`}>
                    <span className="md:hidden">Risk Description</span>
                  </FieldLabel>
                  <Input
                    id={`risk-desc-${idx}`}
                    placeholder="e.g. Vendor delivery delay"
                    aria-invalid={!!rowErr.description}
                    {...register(`risks.${idx}.description` as const)}
                  />
                  <FieldError message={rowErr.description?.message} />
                </Field>

                <Field>
                  <FieldLabel><span className="md:hidden">Category</span></FieldLabel>
                  <Controller
                    control={control}
                    name={`risks.${idx}.category` as const}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger aria-invalid={!!rowErr.category}>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {RISK_CATEGORIES.map((c) => (
                            <SelectItem key={c} value={c}>{c}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <FieldError message={rowErr.category?.message} />
                </Field>

                <Field>
                  <FieldLabel><span className="md:hidden">Severity</span></FieldLabel>
                  <Controller
                    control={control}
                    name={`risks.${idx}.severity` as const}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger aria-invalid={!!rowErr.severity}>
                          <SelectValue placeholder="Select">
                            {field.value && (
                              <span className="flex items-center gap-2">
                                <span className={cn("h-2 w-2 rounded-full", SEVERITY_DOT[field.value as RiskSeverity])} />
                                {field.value}
                              </span>
                            )}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {RISK_SEVERITIES.map((s) => (
                            <SelectItem key={s} value={s}>
                              <span className="flex items-center gap-2">
                                <span className={cn("h-2 w-2 rounded-full", SEVERITY_DOT[s])} />
                                {s}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <FieldError message={rowErr.severity?.message} />
                  {severity && (
                    <div className="md:hidden">
                      <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium", SEVERITY_PILL[severity])}>
                        {severity}
                      </span>
                    </div>
                  )}
                </Field>

                <Field>
                  <FieldLabel htmlFor={`risk-mit-${idx}`}>
                    <span className="md:hidden">Mitigation Plan</span>
                  </FieldLabel>
                  <Input
                    id={`risk-mit-${idx}`}
                    placeholder="How will you mitigate it?"
                    aria-invalid={!!rowErr.mitigation}
                    {...register(`risks.${idx}.mitigation` as const)}
                  />
                  <FieldError message={rowErr.mitigation?.message} />
                </Field>

                <div className="flex md:pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(idx)}
                    disabled={fields.length === 1}
                    aria-label="Remove risk"
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {rootError && <p className="text-xs text-destructive">{rootError}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() =>
            append({ description: "", category: "Technical", severity: "Medium", mitigation: "" })
          }
        >
          <Plus className="h-3.5 w-3.5" /> Add Risk
        </Button>

        <div className="flex items-center gap-2">
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Summary</span>
          {(["High", "Medium", "Low"] as RiskSeverity[]).map((s) => (
            <span
              key={s}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
                SEVERITY_PILL[s],
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", SEVERITY_DOT[s])} />
              {counts[s]} {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}