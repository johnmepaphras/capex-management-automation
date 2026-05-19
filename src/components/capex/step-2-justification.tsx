import { useFormContext } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field, FieldError, FieldHint, FieldLabel } from "./field";
import { PILLARS, type CapexFormValues } from "@/lib/capex-form";
import { cn } from "@/lib/utils";

export function Step2Justification() {
  const { register, watch, setValue, formState: { errors } } =
    useFormContext<CapexFormValues>();
  const values = watch();

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
      <Field className="md:col-span-2">
        <FieldLabel htmlFor="description" required>Project Description</FieldLabel>
        <Textarea
          id="description"
          rows={6}
          placeholder="Describe the project scope, deliverables, and intended outcomes…"
          aria-invalid={!!errors.description}
          {...register("description")}
        />
        <div className="flex items-center justify-between">
          <FieldError message={errors.description?.message} />
          <CharCounter value={values.description ?? ""} min={500} max={5000} />
        </div>
      </Field>

      <Field className="md:col-span-2">
        <FieldLabel htmlFor="justification" required>
          Business Justification
        </FieldLabel>
        <FieldHint className="-mt-1">
          Why is this required? What happens if rejected?
        </FieldHint>
        <Textarea
          id="justification"
          rows={5}
          placeholder="Outline the business case, drivers and consequences of not proceeding…"
          aria-invalid={!!errors.justification}
          {...register("justification")}
        />
        <div className="flex items-center justify-between">
          <FieldError message={errors.justification?.message} />
          <CharCounter value={values.justification ?? ""} min={100} max={3000} />
        </div>
      </Field>

      <Field className="md:col-span-2">
        <FieldLabel required>Strategic Alignment</FieldLabel>
        <Select
          value={values.pillar ?? ""}
          onValueChange={(v) => setValue("pillar", v as any, { shouldValidate: true })}
        >
          <SelectTrigger aria-invalid={!!errors.pillar}>
            <SelectValue placeholder="Select strategic pillar" />
          </SelectTrigger>
          <SelectContent>
            {PILLARS.map((p) => (
              <SelectItem key={p} value={p}>{p}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldError message={errors.pillar?.message as string | undefined} />
      </Field>

      <Field className="md:col-span-2">
        <FieldLabel htmlFor="alternatives" required>
          Alternatives Considered
        </FieldLabel>
        <Textarea
          id="alternatives"
          rows={4}
          placeholder="What other options were evaluated and why was this preferred?"
          aria-invalid={!!errors.alternatives}
          {...register("alternatives")}
        />
        <div className="flex items-center justify-between">
          <FieldError message={errors.alternatives?.message} />
          <CharCounter value={values.alternatives ?? ""} min={50} max={3000} />
        </div>
      </Field>
    </div>
  );
}

function CharCounter({ value, min, max }: { value: string; min: number; max: number }) {
  const len = value.length;
  const belowMin = len < min;
  return (
    <span
      className={cn(
        "text-[11px] tabular-nums",
        belowMin ? "text-muted-foreground" : "text-emerald-600 dark:text-emerald-400",
      )}
    >
      {len.toLocaleString()} / {min.toLocaleString()} min · {max.toLocaleString()} max
    </span>
  );
}
