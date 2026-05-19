export type Status =
  | "Approved"
  | "Pending"
  | "Revision Requested"
  | "Rejected"
  | "Draft";

export interface CapexRow {
  id: string;
  project: string;
  requestor: string;
  department: string;
  amount: number; // in INR
  status: Status;
  updated: string; // display string
}

export interface PendingItem {
  id: string;
  project: string;
  requestor: string;
  amount: number;
  daysWaiting: number;
  tier: string;
}

export const recentActivity: CapexRow[] = [
  {
    id: "CPX-2026-0418",
    project: "Wire Drawing Machine Upgrade — Halol Plant",
    requestor: "Rohan Kulkarni",
    department: "Manufacturing",
    amount: 38500000,
    status: "Pending",
    updated: "2h ago",
  },
  {
    id: "CPX-2026-0417",
    project: "SAP S/4HANA Licence Renewal",
    requestor: "Priya Iyer",
    department: "IT",
    amount: 24750000,
    status: "Approved",
    updated: "Yesterday",
  },
  {
    id: "CPX-2026-0414",
    project: "Daman EHV Cable Line — Phase II Expansion",
    requestor: "Vikram Shah",
    department: "Manufacturing",
    amount: 184200000,
    status: "Pending",
    updated: "2 days ago",
  },
  {
    id: "CPX-2026-0411",
    project: "Roopa HQ — Solar Rooftop Installation (1.2 MW)",
    requestor: "Anjali Deshmukh",
    department: "Facilities",
    amount: 9650000,
    status: "Revision Requested",
    updated: "3 days ago",
  },
  {
    id: "CPX-2026-0409",
    project: "R&D Materials Lab — Spectrometer Procurement",
    requestor: "Dr. Sameer Rao",
    department: "R&D",
    amount: 4280000,
    status: "Rejected",
    updated: "5 days ago",
  },
];

export const pendingQueue: PendingItem[] = [
  {
    id: "CPX-2026-0418",
    project: "Wire Drawing Machine Upgrade — Halol Plant",
    requestor: "Rohan Kulkarni",
    amount: 38500000,
    daysWaiting: 2,
    tier: "Tier 2 · Finance Review",
  },
  {
    id: "CPX-2026-0414",
    project: "Daman EHV Cable Line — Phase II Expansion",
    requestor: "Vikram Shah",
    amount: 184200000,
    daysWaiting: 6,
    tier: "Tier 3 · CFO Sign-off",
  },
  {
    id: "CPX-2026-0405",
    project: "Roorkee Plant — DG Set Replacement (2× 1500 kVA)",
    requestor: "Meera Nair",
    amount: 28700000,
    daysWaiting: 4,
    tier: "Tier 2 · Finance Review",
  },
  {
    id: "CPX-2026-0402",
    project: "FMEG Warehouse Automation — Bhiwandi",
    requestor: "Aditya Sengupta",
    amount: 56300000,
    daysWaiting: 9,
    tier: "Tier 3 · CFO Sign-off",
  },
];

export const departmentMonthly = [
  { month: "Dec", Manufacturing: 280, IT: 90, Facilities: 55, "R&D": 35, Other: 25 },
  { month: "Jan", Manufacturing: 340, IT: 75, Facilities: 60, "R&D": 40, Other: 18 },
  { month: "Feb", Manufacturing: 295, IT: 130, Facilities: 48, "R&D": 30, Other: 22 },
  { month: "Mar", Manufacturing: 410, IT: 110, Facilities: 92, "R&D": 55, Other: 30 },
  { month: "Apr", Manufacturing: 365, IT: 95, Facilities: 70, "R&D": 42, Other: 28 },
  { month: "May", Manufacturing: 488, IT: 165, Facilities: 88, "R&D": 60, Other: 35 },
];

export const categoryUtilisation = [
  { name: "IT", value: 6650, budget: 8000 },
  { name: "Equipment", value: 12400, budget: 14000 },
  { name: "Facilities", value: 3920, budget: 5000 },
  { name: "R&D", value: 2620, budget: 3500 },
  { name: "Other", value: 1580, budget: 2500 },
];
// values above are in ₹ Lakhs

/** Format INR with Lakhs/Crores suffix, optional compact mode */
export function formatINR(amount: number, opts: { compact?: boolean } = {}) {
  const { compact = true } = opts;
  if (!compact) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  }
  const abs = Math.abs(amount);
  if (abs >= 1_00_00_000) return `₹${(amount / 1_00_00_000).toFixed(2)} Cr`;
  if (abs >= 1_00_000) return `₹${(amount / 1_00_000).toFixed(2)} L`;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Format a Lakhs-denominated number */
export function formatLakhs(lakhs: number) {
  if (lakhs >= 100) return `₹${(lakhs / 100).toFixed(2)} Cr`;
  return `₹${lakhs.toFixed(0)} L`;
}
