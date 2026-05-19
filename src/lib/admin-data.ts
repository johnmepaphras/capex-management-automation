export type AdminRole = "Admin" | "Finance Analyst" | "Approver" | "Reviewer" | "Requestor";

export const ROLES: AdminRole[] = ["Admin", "Finance Analyst", "Approver", "Reviewer", "Requestor"];

export const DEPARTMENTS = [
  "Manufacturing",
  "IT",
  "Finance",
  "R&D",
  "Procurement",
  "EHS",
  "Sales",
  "HR",
  "Plant Ops — Halol",
  "Plant Ops — Daman",
] as const;

export type Department = (typeof DEPARTMENTS)[number];

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  department: Department;
  status: "Active" | "Inactive";
  lastLogin: string; // ISO
}

export const MOCK_USERS: AdminUser[] = [
  { id: "U-001", name: "Aarav Mehta", email: "aarav.mehta@polycab.com", role: "Admin", department: "IT", status: "Active", lastLogin: "2026-05-19T08:42:00Z" },
  { id: "U-002", name: "Priya Iyer", email: "priya.iyer@polycab.com", role: "Finance Analyst", department: "Finance", status: "Active", lastLogin: "2026-05-19T07:10:00Z" },
  { id: "U-003", name: "Rohan Kapoor", email: "rohan.kapoor@polycab.com", role: "Approver", department: "Manufacturing", status: "Active", lastLogin: "2026-05-18T18:20:00Z" },
  { id: "U-004", name: "Sneha Pillai", email: "sneha.pillai@polycab.com", role: "Reviewer", department: "Procurement", status: "Active", lastLogin: "2026-05-18T14:55:00Z" },
  { id: "U-005", name: "Vikram Shah", email: "vikram.shah@polycab.com", role: "Requestor", department: "Plant Ops — Halol", status: "Active", lastLogin: "2026-05-17T09:30:00Z" },
  { id: "U-006", name: "Neha Verma", email: "neha.verma@polycab.com", role: "Requestor", department: "R&D", status: "Active", lastLogin: "2026-05-16T11:00:00Z" },
  { id: "U-007", name: "Karthik Raman", email: "karthik.raman@polycab.com", role: "Approver", department: "Plant Ops — Daman", status: "Active", lastLogin: "2026-05-15T16:14:00Z" },
  { id: "U-008", name: "Anjali Desai", email: "anjali.desai@polycab.com", role: "Finance Analyst", department: "Finance", status: "Inactive", lastLogin: "2026-04-30T10:00:00Z" },
  { id: "U-009", name: "Manish Gupta", email: "manish.gupta@polycab.com", role: "Reviewer", department: "EHS", status: "Active", lastLogin: "2026-05-19T06:00:00Z" },
  { id: "U-010", name: "Divya Nair", email: "divya.nair@polycab.com", role: "Requestor", department: "Sales", status: "Active", lastLogin: "2026-05-14T13:25:00Z" },
];

export interface ApprovalTier {
  id: string;
  label: string;
  role: string;
  from: number; // ₹
  to: number;   // ₹ (Infinity allowed)
}

export const DEFAULT_TIERS: ApprovalTier[] = [
  { id: "t1", label: "Tier 1 — Reviewer", role: "Reviewer", from: 0, to: 1_000_000 },
  { id: "t2", label: "Tier 2 — Dept Head", role: "Approver", from: 1_000_000, to: 5_000_000 },
  { id: "t3", label: "Tier 3 — CFO", role: "Finance Analyst", from: 5_000_000, to: 100_000_000 },
  { id: "t4", label: "Tier 4 — MD / Board", role: "Admin", from: 100_000_000, to: Number.POSITIVE_INFINITY },
];

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  role: AdminRole;
  action: string;
  entity: string;
  ip: string;
  details: string;
}

export const MOCK_AUDIT: AuditLogEntry[] = [
  { id: "A-1042", timestamp: "2026-05-19T09:14:22Z", user: "Aarav Mehta", role: "Admin", action: "User Updated", entity: "U-008", ip: "10.12.4.21", details: "Status changed Inactive → Inactive (no-op)" },
  { id: "A-1041", timestamp: "2026-05-19T08:50:11Z", user: "Priya Iyer", role: "Finance Analyst", action: "Submission Approved", entity: "CX-2026-0184", ip: "10.12.4.55", details: "Approved at CFO tier, ₹2.4 Cr" },
  { id: "A-1040", timestamp: "2026-05-19T08:31:02Z", user: "Rohan Kapoor", role: "Approver", action: "Revision Requested", entity: "CX-2026-0182", ip: "10.12.4.32", details: "Requested rework on Financial Analysis section" },
  { id: "A-1039", timestamp: "2026-05-18T17:12:48Z", user: "Vikram Shah", role: "Requestor", action: "Submission Created", entity: "CX-2026-0184", ip: "10.12.4.71", details: "Wire Drawing Machine Upgrade — Halol Plant" },
  { id: "A-1038", timestamp: "2026-05-18T14:02:00Z", user: "Aarav Mehta", role: "Admin", action: "Threshold Updated", entity: "Tier 3", ip: "10.12.4.21", details: "Changed CFO ceiling ₹8 Cr → ₹10 Cr" },
  { id: "A-1037", timestamp: "2026-05-18T11:45:33Z", user: "Sneha Pillai", role: "Reviewer", action: "Submission Reviewed", entity: "CX-2026-0181", ip: "10.12.4.40", details: "Forwarded to Dept Head" },
  { id: "A-1036", timestamp: "2026-05-17T16:22:09Z", user: "Karthik Raman", role: "Approver", action: "Submission Rejected", entity: "CX-2026-0179", ip: "10.12.4.62", details: "Reason: Duplicate of CX-2026-0170" },
  { id: "A-1035", timestamp: "2026-05-17T09:05:14Z", user: "Anjali Desai", role: "Finance Analyst", action: "Report Exported", entity: "Q1 FY26 Portfolio", ip: "10.12.4.59", details: "XLSX export, 412 rows" },
];

export interface BenchmarkRow {
  id: string;
  category: string;
  roiRange: string;
  paybackRange: string;
}

export const DEFAULT_BENCHMARKS: BenchmarkRow[] = [
  { id: "b1", category: "Equipment", roiRange: "18 – 28%", paybackRange: "3 – 5 yrs" },
  { id: "b2", category: "IT / Software", roiRange: "25 – 40%", paybackRange: "2 – 3 yrs" },
  { id: "b3", category: "R&D", roiRange: "12 – 22%", paybackRange: "4 – 7 yrs" },
  { id: "b4", category: "Plant Expansion", roiRange: "15 – 25%", paybackRange: "5 – 8 yrs" },
  { id: "b5", category: "EHS / Compliance", roiRange: "N/A (mandatory)", paybackRange: "N/A" },
];

export function formatINR(value: number): string {
  if (!isFinite(value)) return "∞";
  if (value >= 1e7) return `₹${(value / 1e7).toFixed(2)} Cr`;
  if (value >= 1e5) return `₹${(value / 1e5).toFixed(2)} L`;
  return `₹${value.toLocaleString("en-IN")}`;
}

export function routeForAmount(amount: number, tiers: ApprovalTier[]): string[] {
  const chain: string[] = [];
  for (const t of tiers) {
    if (amount >= t.from) chain.push(t.role);
    if (amount < t.to) break;
  }
  return chain;
}

export const ROLE_BADGE: Record<AdminRole, string> = {
  Admin: "bg-slate-900 text-white border-transparent",
  "Finance Analyst": "bg-purple-600 text-white border-transparent",
  Approver: "bg-blue-600 text-white border-transparent",
  Reviewer: "bg-teal-600 text-white border-transparent",
  Requestor: "bg-muted text-foreground border-transparent",
};