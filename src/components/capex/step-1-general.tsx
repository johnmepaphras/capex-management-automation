import { useFormContext } from "react-hook-form";
import { format } from "date-fns";
import { CalendarIcon, UserSearch } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field, FieldLabel, FieldError, FieldHint } from "./field";
import { CATEGORIES, DEPARTMENTS, type CapexFormValues } from "@/lib/capex-form";

export function Step1General() {
  const { register, setValue, watch, formState: { errors } } =
    useFormContext<CapexFormValues>();
  const values = watch();

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
      <Field className="md:col-span-2">
        <FieldLabel htmlFor="projectName" required>Project Name</FieldLabel>
        <Input
          id="projectName"
          placeholder="e.g. Wire Drawing Machine Upgrade — Halol Plant"
          maxLength={120}
          aria-invalid={!!errors.projectName}
          {...register("projectName")}
        />
        <div className="flex items-center justify-between">
          <FieldError message={errors.projectName?.message} />
          <FieldHint>{values.projectName?.length ?? 0} / 120</FieldHint>
        </div>
      </Field>

      <Field>
        <FieldLabel required>Project Category</FieldLabel>
        <Select
          value={values.category ?? ""}
          onValueChange={(v) => setValue("category", v as any, { shouldValidate: true })}
        >
          <SelectTrigger aria-invalid={!!errors.category}>
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldError message={errors.category?.message as string | undefined} />
      </Field>

      <Field>
        <FieldLabel required>Department / Division</FieldLabel>
        <Select
          value={values.department ?? ""}
          onValueChange={(v) => setValue("department", v as any, { shouldValidate: true })}
        >
          <SelectTrigger aria-invalid={!!errors.department}>
            <SelectValue placeholder="Select department" />
          </SelectTrigger>
          <SelectContent>
            {DEPARTMENTS.map((d) => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldError message={errors.department?.message as string | undefined} />
      </Field>

      <Field>
        <FieldLabel htmlFor="projectManager" required>Project Manager</FieldLabel>
        <div className="relative">
          <Input
            id="projectManager"
            placeholder="Search by name or employee ID"
            className="pr-9"
            maxLength={80}
            aria-invalid={!!errors.projectManager}
            {...register("projectManager")}
          />
          <UserSearch className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
        <FieldError message={errors.projectManager?.message} />
      </Field>

      <Field>
        <FieldLabel htmlFor="projectSponsor" required>Project Sponsor</FieldLabel>
        <div className="relative">
          <Input
            id="projectSponsor"
            placeholder="Senior accountable owner"
            className="pr-9"
            maxLength={80}
            aria-invalid={!!errors.projectSponsor}
            {...register("projectSponsor")}
          />
          <UserSearch className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
        <FieldError message={errors.projectSponsor?.message} />
      </Field>

      <Field>
        <FieldLabel required>Proposed Start Date</FieldLabel>
        <DateField
          value={values.startDate}
          onChange={(d) => setValue("startDate", d as Date, { shouldValidate: true })}
          minDate={new Date()}
          invalid={!!errors.startDate}
        />
        <FieldError message={errors.startDate?.message as string | undefined} />
      </Field>

      <Field>
        <FieldLabel required>Proposed End Date</FieldLabel>
        <DateField
          value={values.endDate}
          onChange={(d) => setValue("endDate", d as Date, { shouldValidate: true })}
          minDate={values.startDate ?? new Date()}
          invalid={!!errors.endDate}
        />
        <FieldError message={errors.endDate?.message as string | undefined} />
      </Field>

      <Field className="md:col-span-2">
        <FieldLabel>Project ID</FieldLabel>
        <div className="flex items-center gap-2 rounded-md border border-dashed bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
          <span className="font-mono text-xs">CPX-2026-•••• </span>
          <span className="opacity-60">·</span>
          <span>Will be assigned automatically on submission</span>
        </div>
      </Field>
    </div>
  );
}

function DateField({
  value,
  onChange,
  minDate,
  invalid,
}: {
  value?: Date;
  onChange: (d: Date) => void;
  minDate?: Date;
  invalid?: boolean;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          aria-invalid={invalid}
          className={cn(
            "w-full justify-start text-left font-normal",
            !value && "text-muted-foreground",
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4 opacity-60" />
          {value ? format(value, "PPP") : <span>Pick a date</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={value}
          onSelect={(d) => d && onChange(d)}
          disabled={(d) => (minDate ? d < startOfDay(minDate) : false)}
          initialFocus
          className={cn("p-3 pointer-events-auto")}
        />
      </PopoverContent>
    </Popover>
  );
}

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
