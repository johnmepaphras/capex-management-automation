import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PageShell } from "@/components/shell/page-shell";
import { Stepper } from "@/components/capex/stepper";
import { Step1General } from "@/components/capex/step-1-general";
import { Step2Justification } from "@/components/capex/step-2-justification";
import { Step3Financials } from "@/components/capex/step-3-financials";
import { Step4Risks } from "@/components/capex/step-4-risks";
import { Step5Review } from "@/components/capex/step-5-review";
import { FinancialSnapshot } from "@/components/capex/financial-snapshot";
import {
  step1Schema,
  step2Schema,
  step3Schema,
  step4Schema,
  step5Schema,
  STEPS,
  type AttachedFile,
  type CapexFormValues,
} from "@/lib/capex-form";

export const Route = createFileRoute("/_authenticated/new-request")({
  component: NewRequestPage,
});

// Loose schema for the parent form — per-step validation enforces real rules
const draftSchema = z.object({
  projectName: z.string().optional(),
  category: z.any().optional(),
  department: z.any().optional(),
  projectManager: z.string().optional(),
  projectSponsor: z.string().optional(),
  startDate: z.any().optional(),
  endDate: z.any().optional(),
  description: z.string().optional(),
  justification: z.string().optional(),
  pillar: z.any().optional(),
  alternatives: z.string().optional(),
  totalAmount: z.any().optional(),
  costLines: z.any().optional(),
  opexImpact: z.any().optional(),
  annualSavings: z.any().optional(),
  usefulLife: z.any().optional(),
  discountRate: z.any().optional(),
  risks: z.any().optional(),
  declaration: z.any().optional(),
  roiOverride: z.any().optional(),
  npvOverride: z.any().optional(),
  paybackOverride: z.any().optional(),
});

const STEP_FIELDS: Record<number, (keyof CapexFormValues)[]> = {
  1: [
    "projectName",
    "category",
    "department",
    "projectManager",
    "projectSponsor",
    "startDate",
    "endDate",
  ],
  2: ["description", "justification", "pillar", "alternatives"],
  3: [
    "totalAmount",
    "costLines",
    "opexImpact",
    "annualSavings",
    "usefulLife",
    "discountRate",
  ],
  4: ["risks"] as any,
  5: ["declaration"] as any,
};

const STEP_SCHEMAS: Record<number, z.ZodTypeAny> = {
  1: step1Schema,
  2: step2Schema,
  3: step3Schema,
  4: step4Schema,
  5: step5Schema,
};

function NewRequestPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<number>(1);
  const [completed, setCompleted] = useState<Set<number>>(new Set());
  const [files, setFiles] = useState<AttachedFile[]>([]);

  const form = useForm<CapexFormValues>({
    resolver: zodResolver(draftSchema as any) as any,
    mode: "onChange",
    defaultValues: {
      projectName: "",
      projectManager: "",
      projectSponsor: "",
      description: "",
      justification: "",
      alternatives: "",
      totalAmount: undefined as unknown as number,
      costLines: [
        { description: "", category: "Hardware", cost: 0, notes: "" },
      ],
      opexImpact: 0,
      annualSavings: 0,
      usefulLife: undefined as unknown as number,
      discountRate: 10,
      risks: [
        { description: "", category: "Technical", severity: "Medium", mitigation: "" },
      ],
      declaration: false,
    },
  });

  const validateStep = async (n: number): Promise<boolean> => {
    const schema = STEP_SCHEMAS[n];
    if (!schema) return true;
    const values = form.getValues();
    const result = schema.safeParse(values);
    if (result.success) {
      // Clear any prior errors on this step's fields
      STEP_FIELDS[n]?.forEach((f) => form.clearErrors(f as any));
      return true;
    }
    // Surface zod issues onto react-hook-form
    for (const issue of result.error.issues) {
      const path = issue.path.join(".") || "root";
      form.setError(path as any, { type: "zod", message: issue.message });
    }
    return false;
  };

  const handleNext = async () => {
    const ok = await validateStep(step);
    if (!ok) {
      toast.error("Please fix the highlighted fields before continuing.");
      return;
    }
    setCompleted((prev) => new Set(prev).add(step));
    setStep((s) => Math.min(STEPS.length, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async () => {
    const ok = await validateStep(5);
    if (!ok) {
      toast.error("Please confirm the declaration before submitting.");
      return;
    }
    toast.success("Request submitted for approval", {
      description: "You can track its progress under My Requests.",
    });
    navigate({ to: "/my-requests" });
  };

  const handleBack = () => {
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSaveDraft = () => {
    toast.success("Draft saved", {
      description: "You can resume this request anytime from My Requests.",
    });
  };

  const handleJump = (n: number) => {
    if (n < step || completed.has(n)) setStep(n);
  };

  const currentLabel = useMemo(
    () => STEPS.find((s) => s.id === step)?.label ?? "",
    [step],
  );

  return (
    <PageShell
      title="New CapEx Request"
      description="Submit a Capital Expenditure request for review and multi-tier approval."
      actions={
        <>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => navigate({ to: "/my-requests" })}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Cancel
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={handleSaveDraft}
          >
            <Save className="h-3.5 w-3.5" /> Save Draft
          </Button>
        </>
      }
    >
      <FormProvider {...form}>
        <form
          onSubmit={(e) => e.preventDefault()}
          className="space-y-6"
        >
          <Card className="p-5 sm:p-6">
            <Stepper current={step} completed={completed} onJump={handleJump} />
          </Card>

          <div
            className={
              step >= 3
                ? "grid grid-cols-1 gap-6 lg:grid-cols-[1fr,360px]"
                : ""
            }
          >
          <Card className="p-5 sm:p-8">
            <div className="mb-6 flex items-end justify-between border-b pb-4">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Step {step} of {STEPS.length}
                </div>
                <h2 className="font-serif text-2xl text-foreground">{currentLabel}</h2>
              </div>
              <div className="text-xs text-muted-foreground">
                <span className="text-accent">*</span> Required fields
              </div>
            </div>

            {step === 1 && <Step1General />}
            {step === 2 && <Step2Justification />}
            {step === 3 && <Step3Financials files={files} setFiles={setFiles} />}
            {step === 4 && <Step4Risks />}
            {step === 5 && <Step5Review files={files} onJump={handleJump} />}

            <Separator className="my-6" />

            <div className="flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                disabled={step === 1}
                className="gap-1.5"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="gap-1.5"
                  onClick={handleSaveDraft}
                >
                  <Save className="h-3.5 w-3.5" /> Save as Draft
                </Button>
                {step < STEPS.length ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    className="gap-1.5 bg-primary hover:bg-primary/90"
                  >
                    {step === STEPS.length - 1 ? "Review" : "Next"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={handleSubmit}
                    className="gap-1.5 bg-accent text-accent-foreground hover:bg-accent/90"
                  >
                    Submit for Approval
                  </Button>
                )}
              </div>
            </div>
          </Card>

          {step >= 3 && <FinancialSnapshot />}
          </div>
        </form>
      </FormProvider>
    </PageShell>
  );
}
