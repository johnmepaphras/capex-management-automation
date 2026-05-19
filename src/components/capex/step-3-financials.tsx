import { Controller, useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldHint, FieldLabel } from "./field";
import { InrInput } from "./inr-input";
import { CostBreakdown } from "./cost-breakdown";
import { FileUploader } from "./file-uploader";
import {
  formatCompactINR,
  type AttachedFile,
  type CapexFormValues,
} from "@/lib/capex-form";

interface Props {
  files: AttachedFile[];
  setFiles: (f: AttachedFile[]) => void;
}

export function Step3Financials({ files, setFiles }: Props) {
  const { control, register, watch, formState: { errors } } =
    useFormContext<CapexFormValues>();
  const totalAmount = watch("totalAmount") ?? 0;

  return (
    <div className="space-y-8">
      <section className="space-y-5">
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
          <Field className="md:col-span-2">
            <FieldLabel htmlFor="totalAmount" required>
              Total Requested Amount
            </FieldLabel>
            <Controller
              control={control}
              name="totalAmount"
              render={({ field }) => (
                <InrInput
                  id="totalAmount"
                  value={field.value}
                  onChange={field.onChange}
                  invalid={!!errors.totalAmount}
                  placeholder="0"
                />
              )}
            />
            <div className="flex items-center justify-between">
              <FieldError message={errors.totalAmount?.message} />
              {totalAmount > 0 && (
                <FieldHint>≈ {formatCompactINR(totalAmount)}</FieldHint>
              )}
            </div>
          </Field>
        </div>
      </section>

      <section className="space-y-2">
        <div className="flex items-end justify-between">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Cost Breakdown</h3>
            <p className="text-xs text-muted-foreground">
              Itemise the requested amount. Line items must sum to the total above.
            </p>
          </div>
        </div>
        <CostBreakdown />
      </section>

      <section className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="opexImpact" required>
            Post-Implementation OpEx Impact (₹ / year)
          </FieldLabel>
          <Controller
            control={control}
            name="opexImpact"
            render={({ field }) => (
              <InrInput
                id="opexImpact"
                value={field.value}
                onChange={(v) => field.onChange(v ?? 0)}
                invalid={!!errors.opexImpact}
              />
            )}
          />
          <FieldError message={errors.opexImpact?.message} />
        </Field>

        <Field>
          <FieldLabel htmlFor="annualSavings" required>
            Expected Annual Savings / Revenue (₹ / year)
          </FieldLabel>
          <Controller
            control={control}
            name="annualSavings"
            render={({ field }) => (
              <InrInput
                id="annualSavings"
                value={field.value}
                onChange={(v) => field.onChange(v ?? 0)}
                invalid={!!errors.annualSavings}
              />
            )}
          />
          <FieldError message={errors.annualSavings?.message} />
        </Field>

        <Field>
          <FieldLabel htmlFor="usefulLife" required>
            Project Useful Life (years)
          </FieldLabel>
          <Input
            id="usefulLife"
            type="number"
            min={1}
            max={40}
            step={1}
            placeholder="e.g. 7"
            aria-invalid={!!errors.usefulLife}
            {...register("usefulLife", { valueAsNumber: true })}
          />
          <FieldError message={errors.usefulLife?.message} />
        </Field>

        <Field>
          <FieldLabel htmlFor="discountRate" required>
            Discount Rate (%)
          </FieldLabel>
          <div className="relative">
            <Input
              id="discountRate"
              type="number"
              min={0}
              max={50}
              step={0.1}
              aria-invalid={!!errors.discountRate}
              {...register("discountRate", { valueAsNumber: true })}
              className="pr-8 text-right tabular-nums"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
              %
            </span>
          </div>
          <FieldHint>Default 10% — adjust if your treasury benchmark differs.</FieldHint>
          <FieldError message={errors.discountRate?.message} />
        </Field>
      </section>

      <section className="space-y-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Supporting Documents</h3>
          <p className="text-xs text-muted-foreground">
            Attach quotes, vendor proposals, board papers or technical specs.
          </p>
        </div>
        <FileUploader files={files} onChange={setFiles} />
      </section>
    </div>
  );
}
