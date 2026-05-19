import { Controller, useFormContext } from "react-hook-form";
import { Pencil } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  approvalRouteFor,
  formatCompactINR,
  type AttachedFile,
  type CapexFormValues,
  type RiskSeverity,
} from "@/lib/capex-form";
import { cn } from "@/lib/utils";

interface Props {
  files: AttachedFile[];
  onJump: (step: number) => void;
}

const SEVERITY_PILL: Record<RiskSeverity, string> = {
  High: "bg-rose-500/10 text-rose-600 border-rose-500/20 dark:text-rose-400",
  Medium: "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400",
  Low: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400",
};

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-3 gap-3 py-1.5">
      <dt className="col-span-1 text-[11px] uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="col-span-2 text-sm text-foreground">{value || <span className="text-muted-foreground">—</span>}</dd>
    </div>
  );
}

function SectionHeader({ step, title, onEdit }: { step: number; title: string; onEdit: () => void }) {
  return (
    <div className="flex w-full items-center justify-between pr-2">
      <span className="flex items-center gap-3">
        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-[11px] font-semibold text-accent">
          {step}
        </span>
        <span className="text-sm font-semibold text-foreground">{title}</span>
      </span>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="h-7 gap-1 text-xs text-muted-foreground hover:text-accent"
        onClick={(e) => { e.stopPropagation(); onEdit(); }}
      >
        <Pencil className="h-3 w-3" /> Edit
      </Button>
    </div>
  );
}

function fmtDate(d?: Date) {
  if (!d) return "";
  const date = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function Step5Review({ files, onJump }: Props) {
  const {
    watch,
    control,
    formState: { errors },
  } = useFormContext<CapexFormValues>();

  const v = watch();
  const route = approvalRouteFor(Number(v.totalAmount) || 0);
  const declarationError = (errors as any).declaration?.message as string | undefined;

  return (
    <div className="space-y-6">
      <Accordion type="multiple" defaultValue={["s1", "s2", "s3", "s4"]} className="space-y-3">
        <AccordionItem value="s1" className="rounded-lg border bg-background px-4">
          <AccordionTrigger className="py-3 hover:no-underline">
            <SectionHeader step={1} title="General Details" onEdit={() => onJump(1)} />
          </AccordionTrigger>
          <AccordionContent>
            <dl className="divide-y">
              <Row label="Project Name" value={v.projectName} />
              <Row label="Category" value={v.category} />
              <Row label="Department" value={v.department} />
              <Row label="Project Manager" value={v.projectManager} />
              <Row label="Project Sponsor" value={v.projectSponsor} />
              <Row label="Start Date" value={fmtDate(v.startDate as Date)} />
              <Row label="End Date" value={fmtDate(v.endDate as Date)} />
            </dl>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="s2" className="rounded-lg border bg-background px-4">
          <AccordionTrigger className="py-3 hover:no-underline">
            <SectionHeader step={2} title="Justification" onEdit={() => onJump(2)} />
          </AccordionTrigger>
          <AccordionContent>
            <dl className="divide-y">
              <Row label="Strategic Pillar" value={v.pillar} />
              <Row label="Description" value={<p className="whitespace-pre-wrap text-sm leading-relaxed">{v.description}</p>} />
              <Row label="Business Justification" value={<p className="whitespace-pre-wrap text-sm leading-relaxed">{v.justification}</p>} />
              <Row label="Alternatives Considered" value={<p className="whitespace-pre-wrap text-sm leading-relaxed">{v.alternatives}</p>} />
            </dl>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="s3" className="rounded-lg border bg-background px-4">
          <AccordionTrigger className="py-3 hover:no-underline">
            <SectionHeader step={3} title="Financial Analysis" onEdit={() => onJump(3)} />
          </AccordionTrigger>
          <AccordionContent>
            <dl className="divide-y">
              <Row label="Total Requested" value={<span className="font-serif text-base text-accent">{formatCompactINR(Number(v.totalAmount) || 0)}</span>} />
              <Row label="Annual Savings" value={formatCompactINR(Number(v.annualSavings) || 0)} />
              <Row label="OpEx Impact" value={formatCompactINR(Number(v.opexImpact) || 0)} />
              <Row label="Useful Life" value={v.usefulLife ? `${v.usefulLife} years` : ""} />
              <Row label="Discount Rate" value={v.discountRate != null ? `${v.discountRate}%` : ""} />
              <Row
                label="Cost Breakdown"
                value={
                  <ul className="space-y-1 text-sm">
                    {(v.costLines ?? []).map((l: any, i: number) => (
                      <li key={i} className="flex justify-between gap-3 border-b border-border/40 py-1 last:border-0">
                        <span className="truncate">
                          <span className="text-muted-foreground">[{l.category}]</span> {l.description}
                        </span>
                        <span className="tabular-nums">{formatCompactINR(Number(l.cost) || 0)}</span>
                      </li>
                    ))}
                  </ul>
                }
              />
              <Row
                label="Attachments"
                value={files.length ? `${files.length} file(s) attached` : ""}
              />
            </dl>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="s4" className="rounded-lg border bg-background px-4">
          <AccordionTrigger className="py-3 hover:no-underline">
            <SectionHeader step={4} title="Risk Assessment" onEdit={() => onJump(4)} />
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              {(v.risks ?? []).map((r: any, i: number) => (
                <div key={i} className="rounded-md border bg-muted/30 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium text-foreground">{r.description}</p>
                    <span className={cn("shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium", SEVERITY_PILL[r.severity as RiskSeverity])}>
                      {r.severity}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    <span className="font-medium">{r.category}</span> · Mitigation: {r.mitigation}
                  </p>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="rounded-lg border border-accent/30 bg-accent/5 p-4">
        <div className="text-[11px] font-medium uppercase tracking-wider text-accent">Approval Route</div>
        <p className="mt-1 text-sm text-foreground">
          This request ({formatCompactINR(Number(v.totalAmount) || 0)}) will be routed to:
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {route.tiers.map((t, i) => (
            <span key={t} className="flex items-center gap-2">
              <span className="rounded-md border bg-background px-2.5 py-1 text-xs font-medium text-foreground">{t}</span>
              {i < route.tiers.length - 1 && <span className="text-muted-foreground">→</span>}
            </span>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">{route.tierLabel}</p>
      </div>

      <Separator />

      <div className="space-y-2">
        <div className="flex items-start gap-3 rounded-md border bg-background p-3">
          <Controller
            control={control}
            name={"declaration" as any}
            render={({ field }) => (
              <Checkbox
                id="declaration"
                checked={!!field.value}
                onCheckedChange={(c) => field.onChange(c === true)}
              />
            )}
          />
          <Label htmlFor="declaration" className="text-sm font-normal leading-relaxed text-foreground">
            I confirm that the information provided is accurate and complete to the best of my knowledge.
          </Label>
        </div>
        {declarationError && <p className="text-xs text-destructive">{declarationError}</p>}
      </div>
    </div>
  );
}