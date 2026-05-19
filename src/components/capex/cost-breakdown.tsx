import { useFieldArray, useFormContext } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Controller } from "react-hook-form";
import { InrInput } from "./inr-input";
import {
  LINE_CATEGORIES,
  formatCompactINR,
  type CapexFormValues,
} from "@/lib/capex-form";
import { FieldError } from "./field";
import { cn } from "@/lib/utils";

export function CostBreakdown() {
  const { control, watch, formState: { errors } } = useFormContext<CapexFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "costLines" });
  const lines = watch("costLines") ?? [];
  const total = lines.reduce((s, l) => s + (Number(l?.cost) || 0), 0);
  const totalAmount = watch("totalAmount") ?? 0;
  const diff = totalAmount - total;
  const linesError =
    (errors.costLines as any)?.message ||
    (errors.costLines as any)?.root?.message;

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-lg border">
        <div className="grid grid-cols-12 gap-2 border-b bg-muted/40 px-3 py-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          <div className="col-span-4">Item Description</div>
          <div className="col-span-3">Category</div>
          <div className="col-span-2 text-right">Estimated Cost (₹)</div>
          <div className="col-span-2">Notes</div>
          <div className="col-span-1"></div>
        </div>

        <div className="divide-y">
          {fields.length === 0 && (
            <div className="px-3 py-6 text-center text-xs text-muted-foreground">
              No line items yet. Add one to begin.
            </div>
          )}
          {fields.map((field, i) => {
            const rowErr = (errors.costLines as any)?.[i];
            return (
              <div key={field.id} className="grid grid-cols-12 gap-2 px-3 py-2.5">
                <div className="col-span-4">
                  <Controller
                    control={control}
                    name={`costLines.${i}.description`}
                    render={({ field }) => (
                      <Input
                        {...field}
                        placeholder="e.g. CNC turret lathe — Model XYZ"
                        aria-invalid={!!rowErr?.description}
                        maxLength={160}
                      />
                    )}
                  />
                  <FieldError message={rowErr?.description?.message} />
                </div>
                <div className="col-span-3">
                  <Controller
                    control={control}
                    name={`costLines.${i}.category`}
                    render={({ field }) => (
                      <Select value={field.value ?? ""} onValueChange={field.onChange}>
                        <SelectTrigger aria-invalid={!!rowErr?.category}>
                          <SelectValue placeholder="Category" />
                        </SelectTrigger>
                        <SelectContent>
                          {LINE_CATEGORIES.map((c) => (
                            <SelectItem key={c} value={c}>{c}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <FieldError message={rowErr?.category?.message} />
                </div>
                <div className="col-span-2">
                  <Controller
                    control={control}
                    name={`costLines.${i}.cost`}
                    render={({ field }) => (
                      <InrInput
                        value={field.value}
                        onChange={(v) => field.onChange(v ?? 0)}
                        invalid={!!rowErr?.cost}
                      />
                    )}
                  />
                  <FieldError message={rowErr?.cost?.message} />
                </div>
                <div className="col-span-2">
                  <Controller
                    control={control}
                    name={`costLines.${i}.notes`}
                    render={({ field }) => (
                      <Input
                        {...field}
                        placeholder="Optional"
                        maxLength={200}
                      />
                    )}
                  />
                </div>
                <div className="col-span-1 flex items-start justify-end pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => remove(i)}
                    aria-label="Remove line"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-12 items-center gap-2 border-t bg-muted/20 px-3 py-2.5 text-sm">
          <div className="col-span-9 text-muted-foreground">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() =>
                append({ description: "", category: "Hardware", cost: 0, notes: "" })
              }
            >
              <Plus className="h-3.5 w-3.5" /> Add line item
            </Button>
          </div>
          <div className="col-span-2 text-right">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Running total
            </div>
            <div className="font-serif text-base tabular-nums">
              {formatCompactINR(total)}
            </div>
          </div>
          <div className="col-span-1" />
        </div>
      </div>

      {linesError && <FieldError message={linesError} />}

      {totalAmount > 0 && Math.abs(diff) > 1 && (
        <p
          className={cn(
            "text-xs",
            diff > 0 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400",
          )}
        >
          {diff > 0
            ? `Cost lines are short by ${formatCompactINR(diff)} vs the requested total.`
            : `Cost lines exceed the requested total by ${formatCompactINR(-diff)}.`}
        </p>
      )}
    </div>
  );
}
