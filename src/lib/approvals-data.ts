export type SubmissionStatus =
  | "Draft"
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Revision Requested";

export interface ApprovalStep {
  role: string;
  name: string;
  status: "completed" | "current" | "upcoming";
  decision?: "approved" | "rejected" | "revision";
  date?: string;
  comment?: string;
}

export interface CostLine {
  description: string;
  category: string;
  cost: number;
}

export interface RiskItem {
  description: string;
  category: string;
  severity: "High" | "Medium" | "Low";
  mitigation: string;
}

export interface DocumentItem {
  name: string;
  size: string;
  type: string;
}

export interface Submission {
  id: string;
  project: string;
  requestor: string;
  requestorEmail: string;
  department: string;
  category: string;
  submittedOn: string;
  daysWaiting: number;
  amount: number;
  status: SubmissionStatus;

  // financials
  roi: number;
  npv: number;
  paybackYears: number;
  annualSavings: number;
  opexImpact: number;
  usefulLife: number;
  discountRate: number;

  // form data
  projectManager: string;
  projectSponsor: string;
  startDate: string;
  endDate: string;
  description: string;
  justification: string;
  pillar: string;
  alternatives: string;
  costLines: CostLine[];
  risks: RiskItem[];
  documents: DocumentItem[];

  // approval flow
  approvalChain: ApprovalStep[];
  currentStep: number; // 1-based
  totalSteps: number;
  currentStageLabel: string;
}

const lorem =
  "This investment underpins Polycab's manufacturing excellence strategy by replacing ageing assets with high-throughput, energy-efficient equipment. Detailed vendor evaluation has been completed across three OEMs, and the proposed solution offers the strongest combination of cycle time reduction, scrap minimisation and after-sales support. Implementation will be phased to minimise production downtime, with full commissioning targeted before the next financial year. Total cost of ownership has been modelled over a seven-year horizon and benchmarked against industry references.";

const altText =
  "Three alternatives were evaluated: (a) refurbishing the existing line, which offered limited throughput uplift; (b) outsourcing to a contract manufacturer, which introduced supply-chain risk and margin dilution; (c) the proposed greenfield installation, which delivers the strongest NPV and strategic optionality.";

function mkChain(amount: number, currentStep: number): { chain: ApprovalStep[]; label: string } {
  const tiers: { role: string; name: string }[] = [
    { role: "Reviewer", name: "Neha Krishnan" },
    { role: "Department Head", name: "Arjun Malhotra" },
  ];
  if (amount >= 25_00_00_000) tiers.push({ role: "CFO", name: "Gaurav Sethi" });
  if (amount >= 75_00_00_000) tiers.push({ role: "MD", name: "Inder Jaisinghani" });
  if (amount >= 150_00_00_000) tiers.push({ role: "Board", name: "Polycab Board" });

  const chain: ApprovalStep[] = tiers.map((t, i) => {
    const idx = i + 1;
    if (idx < currentStep)
      return {
        ...t,
        status: "completed",
        decision: "approved",
        date: `${idx + 1} day${idx ? "s" : ""} ago`,
        comment:
          idx === 1
            ? "Financials verified. Cost breakdown reconciles with vendor quotes."
            : "Strategically aligned with department roadmap. Approved.",
      };
    if (idx === currentStep) return { ...t, status: "current" };
    return { ...t, status: "upcoming" };
  });
  return { chain, label: `Step ${currentStep} of ${tiers.length} — ${tiers[currentStep - 1].role} Review` };
}

function buildSubmission(partial: Partial<Submission> & Pick<Submission, "id" | "project" | "requestor" | "department" | "category" | "amount" | "submittedOn" | "daysWaiting" | "currentStep">): Submission {
  const { chain, label } = mkChain(partial.amount, partial.currentStep);
  const annualSavings = partial.annualSavings ?? Math.round(partial.amount * 0.32);
  const opexImpact = partial.opexImpact ?? Math.round(partial.amount * 0.04);
  const usefulLife = partial.usefulLife ?? 7;
  const discountRate = partial.discountRate ?? 10;
  const net = annualSavings - opexImpact;
  const roi = ((net * usefulLife - partial.amount) / partial.amount) * 100;
  const r = discountRate / 100;
  let npv = -partial.amount;
  for (let y = 1; y <= usefulLife; y++) npv += net / Math.pow(1 + r, y);
  const paybackYears = net > 0 ? partial.amount / net : 0;

  return {
    requestorEmail: `${partial.requestor.toLowerCase().replace(/[^a-z]/g, ".")}@polycab.com`,
    status: "Pending",
    roi,
    npv,
    paybackYears,
    annualSavings,
    opexImpact,
    usefulLife,
    discountRate,
    projectManager: partial.requestor,
    projectSponsor: "S. Inder Jaisinghani",
    startDate: "15 Jun 2026",
    endDate: "30 Mar 2027",
    description: lorem,
    justification:
      "Aligned with the FY27 Operational Excellence plan. Generates measurable productivity and quality gains within the first 18 months while opening capacity for the high-margin export portfolio.",
    pillar: "Manufacturing Excellence",
    alternatives: altText,
    costLines: [
      { description: "Primary machinery & installation", category: "Machinery", cost: Math.round(partial.amount * 0.62) },
      { description: "Civil works & utilities", category: "Civil Works", cost: Math.round(partial.amount * 0.18) },
      { description: "Commissioning & training services", category: "Services", cost: Math.round(partial.amount * 0.12) },
      { description: "Contingency (8%)", category: "Contingency", cost: Math.round(partial.amount * 0.08) },
    ],
    risks: [
      {
        description: "Vendor delivery slippage from imported sub-assemblies",
        category: "Operational",
        severity: "Medium",
        mitigation: "Stage payments linked to milestones; backup vendor pre-qualified.",
      },
      {
        description: "Production downtime during cut-over",
        category: "Operational",
        severity: "High",
        mitigation: "Phased cut-over over two weekends; buffer stock built up in advance.",
      },
      {
        description: "FX exposure on imported components",
        category: "Financial",
        severity: "Low",
        mitigation: "Forward cover taken on ~70% of FX exposure at PO stage.",
      },
    ],
    documents: [
      { name: "Vendor Quotes Comparison.xlsx", size: "1.2 MB", type: "xlsx" },
      { name: "Technical Specifications.pdf", size: "3.8 MB", type: "pdf" },
      { name: "Site Survey Report.pdf", size: "5.1 MB", type: "pdf" },
      { name: "Financial Model.xlsx", size: "640 KB", type: "xlsx" },
    ],
    approvalChain: chain,
    totalSteps: chain.length,
    currentStageLabel: label,
    ...partial,
  } as Submission;
}

export const submissions: Submission[] = [
  buildSubmission({
    id: "CPX-2026-0418",
    project: "Wire Drawing Machine Upgrade — Halol Plant",
    requestor: "Rohan Kulkarni",
    department: "Manufacturing",
    category: "Plant & Equipment",
    amount: 85_00_00_000,
    submittedOn: "16 May 2026",
    daysWaiting: 2,
    currentStep: 2,
  }),
  buildSubmission({
    id: "CPX-2026-0414",
    project: "Daman EHV Cable Line — Phase II Expansion",
    requestor: "Vikram Shah",
    department: "Manufacturing",
    category: "Plant & Equipment",
    amount: 184_20_00_000,
    submittedOn: "11 May 2026",
    daysWaiting: 6,
    currentStep: 4,
  }),
  buildSubmission({
    id: "CPX-2026-0405",
    project: "Roorkee Plant — DG Set Replacement (2× 1500 kVA)",
    requestor: "Meera Nair",
    department: "Facilities",
    category: "Facilities",
    amount: 64_00_00_000,
    submittedOn: "13 May 2026",
    daysWaiting: 4,
    currentStep: 3,
  }),
  buildSubmission({
    id: "CPX-2026-0402",
    project: "FMEG Warehouse Automation — Bhiwandi",
    requestor: "Aditya Sengupta",
    department: "Supply Chain",
    category: "Plant & Equipment",
    amount: 112_50_00_000,
    submittedOn: "08 May 2026",
    daysWaiting: 9,
    currentStep: 3,
  }),
  buildSubmission({
    id: "CPX-2026-0417",
    project: "SAP S/4HANA Licence Renewal",
    requestor: "Priya Iyer",
    department: "IT",
    category: "IT Infrastructure",
    amount: 47_50_00_000,
    submittedOn: "10 May 2026",
    daysWaiting: 1,
    currentStep: 2,
  }),
  buildSubmission({
    id: "CPX-2026-0411",
    project: "Roopa HQ — Solar Rooftop Installation (1.2 MW)",
    requestor: "Anjali Deshmukh",
    department: "Facilities",
    category: "Facilities",
    amount: 96_50_00_000,
    submittedOn: "07 May 2026",
    daysWaiting: 11,
    currentStep: 2,
    status: "Revision Requested",
  }),
  buildSubmission({
    id: "CPX-2026-0409",
    project: "R&D Materials Lab — Spectrometer Procurement",
    requestor: "Sameer Rao",
    department: "R&D",
    category: "R&D",
    amount: 42_80_00_000,
    submittedOn: "05 May 2026",
    daysWaiting: 13,
    currentStep: 2,
    status: "Rejected",
  }),
  buildSubmission({
    id: "CPX-2026-0398",
    project: "Goa Plant — Compressor House Modernisation",
    requestor: "Karthik Menon",
    department: "Manufacturing",
    category: "Plant & Equipment",
    amount: 118_00_00_000,
    submittedOn: "02 May 2026",
    daysWaiting: 16,
    currentStep: 3,
    status: "Approved",
  }),
  buildSubmission({
    id: "CPX-2026-0395",
    project: "Fleet Refresh — 12× Tata Ace EV (Last Mile)",
    requestor: "Sanjay Pillai",
    department: "Supply Chain",
    category: "Vehicles",
    amount: 78_60_00_000,
    submittedOn: "01 May 2026",
    daysWaiting: 17,
    currentStep: 2,
    status: "Approved",
  }),
  buildSubmission({
    id: "CPX-2026-0389",
    project: "Mumbai HQ — Office Refurbishment Phase 1",
    requestor: "Tanvi Kapoor",
    department: "Facilities",
    category: "Facilities",
    amount: 185_00_00_000,
    submittedOn: "27 Apr 2026",
    daysWaiting: 21,
    currentStep: 3,
    status: "Approved",
  }),
  buildSubmission({
    id: "CPX-2026-0420",
    project: "Halol Plant — Effluent Treatment Upgrade",
    requestor: "Ramesh Patel",
    department: "Manufacturing",
    category: "Facilities",
    amount: 142_00_00_000,
    submittedOn: "17 May 2026",
    daysWaiting: 1,
    currentStep: 2,
  }),
  buildSubmission({
    id: "CPX-2026-0422",
    project: "Cybersecurity Stack — SIEM & EDR Deployment",
    requestor: "Nikhil Joshi",
    department: "IT",
    category: "IT Infrastructure",
    amount: 64_20_00_000,
    submittedOn: "18 May 2026",
    daysWaiting: 1,
    currentStep: 2,
  }),
];

export function getSubmission(id: string) {
  return submissions.find((s) => s.id === id);
}

export const DEPARTMENT_OPTIONS = [
  "All Departments",
  "Manufacturing",
  "IT",
  "Facilities",
  "Supply Chain",
  "R&D",
  "Finance",
  "HR",
] as const;

export const AMOUNT_RANGES = [
  { label: "Any amount", min: 0, max: Infinity },
  { label: "< ₹50 Cr", min: 0, max: 50_00_00_000 },
  { label: "₹50 Cr – ₹100 Cr", min: 50_00_00_000, max: 100_00_00_000 },
  { label: "₹100 Cr – ₹150 Cr", min: 100_00_00_000, max: 150_00_00_000 },
  { label: "> ₹150 Cr", min: 150_00_00_000, max: Infinity },
] as const;

export const DATE_RANGES = [
  { label: "Any time", days: Infinity },
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
  { label: "Last 90 days", days: 90 },
] as const;

export const SORT_OPTIONS = [
  { value: "oldest", label: "Oldest first" },
  { value: "newest", label: "Newest first" },
  { value: "amount-desc", label: "Amount: high to low" },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]["value"];