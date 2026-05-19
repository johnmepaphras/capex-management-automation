import { z } from "zod";

export const CATEGORIES = [
  "IT Infrastructure",
  "Plant & Equipment",
  "Facilities",
  "R&D",
  "Vehicles",
  "Other",
] as const;

export const DEPARTMENTS = [
  "Manufacturing",
  "Sales",
  "IT",
  "Finance",
  "HR",
  "Supply Chain",
  "R&D",
] as const;

export const PILLARS = [
  "Manufacturing Excellence",
  "Digital Transformation",
  "Market Expansion",
  "Cost Optimisation",
  "Sustainability",
  "People & Safety",
] as const;

export const LINE_CATEGORIES = [
  "Hardware",
  "Software",
  "Machinery",
  "Civil Works",
  "Services",
  "Licences",
  "Contingency",
  "Other",
] as const;

export const RISK_CATEGORIES = [
  "Technical",
  "Operational",
  "Financial",
  "Regulatory",
  "Safety",
] as const;

export const RISK_SEVERITIES = ["High", "Medium", "Low"] as const;
export type RiskSeverity = (typeof RISK_SEVERITIES)[number];

const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

export const step1Schema = z
  .object({
    projectName: z
      .string()
      .trim()
      .min(3, "Project name must be at least 3 characters")
      .max(120, "Max 120 characters"),
    category: z.enum(CATEGORIES, { errorMap: () => ({ message: "Select a category" }) }),
    department: z.enum(DEPARTMENTS, { errorMap: () => ({ message: "Select a department" }) }),
    projectManager: z.string().trim().min(2, "Project Manager is required").max(80),
    projectSponsor: z.string().trim().min(2, "Project Sponsor is required").max(80),
    startDate: z.date({ required_error: "Start date is required" }),
    endDate: z.date({ required_error: "End date is required" }),
  })
  .refine((d) => d.startDate >= today(), {
    message: "Start date cannot be in the past",
    path: ["startDate"],
  })
  .refine((d) => d.endDate > d.startDate, {
    message: "End date must be after start date",
    path: ["endDate"],
  });

export const step2Schema = z.object({
  description: z
    .string()
    .trim()
    .min(500, "Add at least 500 characters describing the project")
    .max(5000, "Max 5,000 characters"),
  justification: z
    .string()
    .trim()
    .min(100, "Business justification needs at least 100 characters")
    .max(3000),
  pillar: z.enum(PILLARS, { errorMap: () => ({ message: "Select a strategic pillar" }) }),
  alternatives: z.string().trim().min(50, "Document the alternatives considered (50+ chars)").max(3000),
});

export const costLineSchema = z.object({
  description: z.string().trim().min(2, "Required").max(160),
  category: z.enum(LINE_CATEGORIES, { errorMap: () => ({ message: "Select" }) }),
  cost: z
    .number({ invalid_type_error: "Enter amount" })
    .nonnegative("Cost cannot be negative")
    .max(1e12, "Too large"),
  notes: z.string().trim().max(200).optional().or(z.literal("")),
});

export const step3Schema = z
  .object({
    totalAmount: z
      .number({ invalid_type_error: "Enter the total requested amount" })
      .positive("Amount must be greater than zero")
      .max(1e12, "Amount exceeds maximum"),
    costLines: z.array(costLineSchema).min(1, "Add at least one cost line item"),
    opexImpact: z.number({ invalid_type_error: "Enter OpEx impact" }).min(0).max(1e12),
    annualSavings: z.number({ invalid_type_error: "Enter annual savings" }).min(0).max(1e12),
    usefulLife: z
      .number({ invalid_type_error: "Enter useful life in years" })
      .int("Enter whole years")
      .min(1, "At least 1 year")
      .max(40, "Max 40 years"),
    discountRate: z
      .number({ invalid_type_error: "Enter discount rate" })
      .min(0, "Cannot be negative")
      .max(50, "Discount rate seems too high"),
  })
  .refine(
    (d) => {
      const sum = d.costLines.reduce((s, l) => s + (Number(l.cost) || 0), 0);
      // allow small rounding difference
      return Math.abs(sum - d.totalAmount) <= 1;
    },
    {
      message: "Cost line items must sum to the total requested amount",
      path: ["costLines"],
    },
  );

export const capexFormSchema = step1Schema.and(step2Schema).and(step3Schema);

export const riskSchema = z.object({
  description: z.string().trim().min(3, "Describe the risk").max(200),
  category: z.enum(RISK_CATEGORIES, { errorMap: () => ({ message: "Select" }) }),
  severity: z.enum(RISK_SEVERITIES, { errorMap: () => ({ message: "Select" }) }),
  mitigation: z.string().trim().min(3, "Add a mitigation plan").max(300),
});

export const step4Schema = z.object({
  risks: z.array(riskSchema).min(1, "Add at least one risk"),
});

export const step5Schema = z.object({
  declaration: z.literal(true, {
    errorMap: () => ({ message: "You must confirm the declaration to submit" }),
  }),
});

export type CapexFormValues = z.infer<typeof capexFormSchema> & {
  risks: z.infer<typeof riskSchema>[];
  declaration?: boolean;
  roiOverride?: number;
  npvOverride?: number;
  paybackOverride?: number;
};

export type AttachedFile = { id: string; name: string; size: number; type: string };

export const STEPS = [
  { id: 1, label: "General Details" },
  { id: 2, label: "Justification" },
  { id: 3, label: "Financial Analysis" },
  { id: 4, label: "Risk Assessment" },
  { id: 5, label: "Review & Submit" },
] as const;

export interface ApprovalRoute {
  tiers: string[];
  tierLabel: string;
}

/** Determine approver route based on requested amount. */
export function approvalRouteFor(amount: number): ApprovalRoute {
  if (!amount || amount <= 0) {
    return { tiers: ["Reviewer"], tierLabel: "Pending amount" };
  }
  if (amount < 50_00_000) {
    return {
      tiers: ["Reviewer", "Department Head"],
      tierLabel: "Tier 1 (< ₹50 L)",
    };
  }
  if (amount < 2_00_00_000) {
    return {
      tiers: ["Reviewer", "Department Head", "CFO"],
      tierLabel: "Tier 2 (₹50 L – ₹2 Cr)",
    };
  }
  if (amount < 10_00_00_000) {
    return {
      tiers: ["Reviewer", "Department Head", "CFO", "MD"],
      tierLabel: "Tier 3 (₹2 Cr – ₹10 Cr)",
    };
  }
  return {
    tiers: ["Reviewer", "Department Head", "CFO", "MD", "Board"],
    tierLabel: "Tier 4 (> ₹10 Cr)",
  };
}

/** Indian-format currency formatter (no decimals). */
export function formatINRInput(n: number | undefined | null) {
  if (n === undefined || n === null || Number.isNaN(n)) return "";
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);
}

/** Parse a user-typed INR string (commas allowed). */
export function parseINRInput(s: string): number | undefined {
  const cleaned = s.replace(/[^\d.]/g, "");
  if (!cleaned) return undefined;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : undefined;
}

export function formatCompactINR(n: number) {
  if (!Number.isFinite(n) || n === 0) return "₹0";
  const abs = Math.abs(n);
  if (abs >= 1_00_00_000) return `₹${(n / 1_00_00_000).toFixed(2)} Cr`;
  if (abs >= 1_00_000) return `₹${(n / 1_00_000).toFixed(2)} L`;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}
