import { submissions, type Submission } from "./approvals-data";

export const DATE_PRESETS = [
  { value: "this-month", label: "This Month" },
  { value: "this-quarter", label: "This Quarter" },
  { value: "this-fy", label: "This FY" },
  { value: "last-fy", label: "Last FY" },
  { value: "custom", label: "Custom Range" },
] as const;
export type DatePreset = (typeof DATE_PRESETS)[number]["value"];

/* ---------- Portfolio summary ---------- */
export const portfolioSummary = {
  totalApprovedCr: 268.4,
  totalRequests: 142,
  approvalRatePct: 78.9,
  avgCycleDays: 9.4,
  trends: {
    totalApproved: { dir: "up" as const, pct: "12.4%" },
    totalRequests: { dir: "up" as const, pct: "8.1%" },
    approvalRate: { dir: "up" as const, pct: "3.2%" },
    avgCycle: { dir: "down" as const, pct: "1.8d" }, // down = good
  },
};

/* ---------- Monthly trend (last 12 months, ₹ Crores) ---------- */
export const monthlyTrend = [
  { month: "Jun '25", value: 14.8 },
  { month: "Jul '25", value: 18.2 },
  { month: "Aug '25", value: 22.6 },
  { month: "Sep '25", value: 16.9 },
  { month: "Oct '25", value: 28.4 },
  { month: "Nov '25", value: 24.1 },
  { month: "Dec '25", value: 19.5 },
  { month: "Jan '26", value: 27.8 },
  { month: "Feb '26", value: 31.2 },
  { month: "Mar '26", value: 36.4 },
  { month: "Apr '26", value: 22.9 },
  { month: "May '26", value: 33.6 },
];

/* ---------- Capex by category per quarter (₹ Crores) ---------- */
export const categoryByQuarter = [
  { quarter: "Q1 FY26", IT: 6.2, Equipment: 18.5, Facilities: 4.1, "R&D": 2.8, Other: 1.4 },
  { quarter: "Q2 FY26", IT: 8.4, Equipment: 24.6, Facilities: 5.7, "R&D": 3.5, Other: 2.1 },
  { quarter: "Q3 FY26", IT: 7.1, Equipment: 21.2, Facilities: 6.9, "R&D": 4.2, Other: 1.8 },
  { quarter: "Q4 FY26", IT: 11.3, Equipment: 32.4, Facilities: 8.2, "R&D": 5.4, Other: 2.6 },
];

/* ---------- Top departments (₹ Crores) ---------- */
export const topDepartments = [
  { department: "Manufacturing", value: 142.8 },
  { department: "IT", value: 38.6 },
  { department: "Facilities", value: 32.4 },
  { department: "Supply Chain", value: 28.1 },
  { department: "R&D", value: 16.2 },
];

/* ---------- Financial KPIs + sparklines ---------- */
export const financialKpis = {
  weightedRoiPct: 142.6,
  portfolioNpvCr: 318.9,
  avgPaybackYears: 3.4,
  roiSpark: [98, 112, 108, 124, 118, 132, 138, 142],
  npvSpark: [180, 198, 215, 240, 258, 276, 298, 318],
  paybackSpark: [4.6, 4.4, 4.1, 3.9, 3.8, 3.6, 3.5, 3.4],
};

/* ---------- Standard reports ---------- */
export interface StandardReport {
  id: string;
  title: string;
  description: string;
  lastGenerated: string;
}
export const standardReports: StandardReport[] = [
  {
    id: "ytd-dept",
    title: "Capex Approved YTD by Department",
    description: "Department-wise YTD spend with comparison to budget and prior FY.",
    lastGenerated: "18 May 2026, 09:14",
  },
  {
    id: "aged-pending",
    title: "Pending Approvals Aged Report",
    description: "Submissions outstanding by tier with ageing buckets (0–7 / 8–14 / 15+ days).",
    lastGenerated: "19 May 2026, 06:00",
  },
  {
    id: "budget-util",
    title: "Budget Utilisation Summary",
    description: "Category-wise budget consumption with variance and forecast over-run flags.",
    lastGenerated: "15 May 2026, 17:42",
  },
  {
    id: "rejection-rate",
    title: "Rejection & Revision Rate Analysis",
    description: "Rolling 12-month breakdown of revision and rejection reasons by approver tier.",
    lastGenerated: "12 May 2026, 11:08",
  },
  {
    id: "fin-perf",
    title: "Financial Performance Summary (ROI / NPV)",
    description: "Portfolio ROI, NPV and payback distribution across approved projects.",
    lastGenerated: "10 May 2026, 14:31",
  },
  {
    id: "audit-log",
    title: "Full Audit Log",
    description: "Chronological log of every submission, decision and override event.",
    lastGenerated: "19 May 2026, 06:00",
  },
];

/* ---------- Detailed data table rows ---------- */
export interface ReportRow {
  id: string;
  project: string;
  department: string;
  category: string;
  amount: number;
  roi: number;
  npv: number;
  paybackYears: number;
  status: Submission["status"];
  approvedBy: string;
  approvalDate: string;
}

const APPROVERS = [
  "Gaurav Sethi (CFO)",
  "Arjun Malhotra (Dept Head)",
  "Inder Jaisinghani (MD)",
  "Polycab Board",
  "Neha Krishnan (Reviewer)",
];
const DATES = [
  "02 May 2026",
  "27 Apr 2026",
  "18 Apr 2026",
  "10 Apr 2026",
  "02 Apr 2026",
  "24 Mar 2026",
  "14 Mar 2026",
  "01 Mar 2026",
];

function rowFromSubmission(s: Submission, i: number): ReportRow {
  return {
    id: s.id,
    project: s.project,
    department: s.department,
    category: s.category,
    amount: s.amount,
    roi: s.roi,
    npv: s.npv,
    paybackYears: s.paybackYears,
    status: s.status,
    approvedBy: s.status === "Approved" ? APPROVERS[i % APPROVERS.length] : "—",
    approvalDate: s.status === "Approved" ? DATES[i % DATES.length] : "—",
  };
}

const EXTRA_PROJECTS: Array<Pick<ReportRow, "id" | "project" | "department" | "category" | "amount"> & { roi: number; payback: number; status: Submission["status"] }> = [
  { id: "CPX-2026-0378", project: "Halol Plant — Robotic Coiling Line", department: "Manufacturing", category: "Plant & Equipment", amount: 162_00_00_000, roi: 168, payback: 3.1, status: "Approved" },
  { id: "CPX-2026-0372", project: "Daman — Compounding Line Capacity Expansion", department: "Manufacturing", category: "Plant & Equipment", amount: 124_00_00_000, roi: 154, payback: 3.6, status: "Approved" },
  { id: "CPX-2026-0368", project: "Pan-India SD-WAN Refresh", department: "IT", category: "IT Infrastructure", amount: 85_00_00_000, roi: 122, payback: 3.8, status: "Approved" },
  { id: "CPX-2026-0362", project: "Roorkee — Switchgear Test Bay", department: "R&D", category: "R&D", amount: 92_00_00_000, roi: 96, payback: 4.4, status: "Approved" },
  { id: "CPX-2026-0359", project: "Bhiwandi — WMS Phase II", department: "Supply Chain", category: "IT Infrastructure", amount: 64_00_00_000, roi: 138, payback: 3.3, status: "Approved" },
  { id: "CPX-2026-0354", project: "Goa — Captive Solar 2.4 MW", department: "Facilities", category: "Facilities", amount: 115_00_00_000, roi: 178, payback: 3.0, status: "Approved" },
  { id: "CPX-2026-0348", project: "FY27 Cable Drum Forging Press", department: "Manufacturing", category: "Plant & Equipment", amount: 230_00_00_000, roi: 161, payback: 3.4, status: "Approved" },
  { id: "CPX-2026-0341", project: "HR Cloud Suite — Workday Migration", department: "HR", category: "IT Infrastructure", amount: 45_00_00_000, roi: 88, payback: 4.6, status: "Rejected" },
  { id: "CPX-2026-0337", project: "Halol — Material Handling AGVs (8 units)", department: "Manufacturing", category: "Plant & Equipment", amount: 84_00_00_000, roi: 132, payback: 3.7, status: "Approved" },
  { id: "CPX-2026-0331", project: "Roopa HQ — BMS & HVAC Retrofit", department: "Facilities", category: "Facilities", amount: 38_00_00_000, roi: 104, payback: 4.1, status: "Approved" },
  { id: "CPX-2026-0326", project: "R&D — Polymer Extrusion Test Rig", department: "R&D", category: "R&D", amount: 54_00_00_000, roi: 92, payback: 4.5, status: "Approved" },
  { id: "CPX-2026-0319", project: "Pan-India Endpoint Refresh (1,200 units)", department: "IT", category: "IT Infrastructure", amount: 56_00_00_000, roi: 76, payback: 5.1, status: "Approved" },
  { id: "CPX-2026-0314", project: "Daman — Cable Sheathing Line Auto-Inspection", department: "Manufacturing", category: "Plant & Equipment", amount: 112_00_00_000, roi: 148, payback: 3.5, status: "Approved" },
  { id: "CPX-2026-0307", project: "Mumbai HQ — Server Room UPS Upgrade", department: "IT", category: "IT Infrastructure", amount: 32_00_00_000, roi: 84, payback: 4.7, status: "Revision Requested" },
];

export function buildReportRows(): ReportRow[] {
  const base = submissions.map((s, i) => rowFromSubmission(s, i));
  const extras: ReportRow[] = EXTRA_PROJECTS.map((p, i) => {
    const net = (p.roi / 100 + 1) * p.amount / 7; // synthetic
    const npv = net * 7 - p.amount; // very rough; for display only
    return {
      id: p.id,
      project: p.project,
      department: p.department,
      category: p.category,
      amount: p.amount,
      roi: p.roi,
      npv,
      paybackYears: p.payback,
      status: p.status,
      approvedBy: p.status === "Approved" ? APPROVERS[(i + 2) % APPROVERS.length] : "—",
      approvalDate: p.status === "Approved" ? DATES[(i + 1) % DATES.length] : "—",
    };
  });
  return [...base, ...extras];
}

export const REPORT_COLUMNS = [
  { key: "id", label: "ID" },
  { key: "project", label: "Project" },
  { key: "department", label: "Dept" },
  { key: "category", label: "Category" },
  { key: "amount", label: "Amount" },
  { key: "roi", label: "ROI" },
  { key: "npv", label: "NPV" },
  { key: "paybackYears", label: "Payback" },
  { key: "status", label: "Status" },
  { key: "approvedBy", label: "Approved By" },
  { key: "approvalDate", label: "Approval Date" },
] as const;
export type ReportColumnKey = (typeof REPORT_COLUMNS)[number]["key"];