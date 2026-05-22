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
    amount: 850000000,
    status: "Pending",
    updated: "2h ago",
  },
  {
    id: "CPX-2026-0417",
    project: "SAP S/4HANA Licence Renewal",
    requestor: "Priya Iyer",
    department: "IT",
    amount: 475000000,
    status: "Approved",
    updated: "Yesterday",
  },
  {
    id: "CPX-2026-0414",
    project: "Daman EHV Cable Line — Phase II Expansion",
    requestor: "Vikram Shah",
    department: "Manufacturing",
    amount: 1842000000,
    status: "Pending",
    updated: "2 days ago",
  },
  {
    id: "CPX-2026-0411",
    project: "Roopa HQ — Solar Rooftop Installation (1.2 MW)",
    requestor: "Anjali Deshmukh",
    department: "Facilities",
    amount: 965000000,
    status: "Revision Requested",
    updated: "3 days ago",
  },
  {
    id: "CPX-2026-0409",
    project: "R&D Materials Lab — Spectrometer Procurement",
    requestor: "Dr. Sameer Rao",
    department: "R&D",
    amount: 428000000,
    status: "Rejected",
    updated: "5 days ago",
  },
];

export const pendingQueue: PendingItem[] = [
  {
    id: "CPX-2026-0418",
    project: "Wire Drawing Machine Upgrade — Halol Plant",
    requestor: "Rohan Kulkarni",
    amount: 850000000,
    daysWaiting: 2,
    tier: "Tier 2 · Finance Review",
  },
  {
    id: "CPX-2026-0414",
    project: "Daman EHV Cable Line — Phase II Expansion",
    requestor: "Vikram Shah",
    amount: 1842000000,
    daysWaiting: 6,
    tier: "Tier 3 · CFO Sign-off",
  },
  {
    id: "CPX-2026-0405",
    project: "Roorkee Plant — DG Set Replacement (2× 1500 kVA)",
    requestor: "Meera Nair",
    amount: 640000000,
    daysWaiting: 4,
    tier: "Tier 2 · Finance Review",
  },
  {
    id: "CPX-2026-0402",
    project: "FMEG Warehouse Automation — Bhiwandi",
    requestor: "Aditya Sengupta",
    amount: 1125000000,
    daysWaiting: 9,
    tier: "Tier 3 · CFO Sign-off",
  },
];

export const departmentMonthly = [
  { month: "Dec", Manufacturing: 6200, IT: 1800, Facilities: 1100, "R&D": 700, Other: 500 },
  { month: "Jan", Manufacturing: 7400, IT: 1500, Facilities: 1200, "R&D": 800, Other: 380 },
  { month: "Feb", Manufacturing: 6500, IT: 2600, Facilities: 960, "R&D": 620, Other: 460 },
  { month: "Mar", Manufacturing: 9000, IT: 2200, Facilities: 1840, "R&D": 1100, Other: 620 },
  { month: "Apr", Manufacturing: 8000, IT: 1900, Facilities: 1400, "R&D": 860, Other: 580 },
  { month: "May", Manufacturing: 10700, IT: 3300, Facilities: 1760, "R&D": 1200, Other: 720 },
];

export const categoryUtilisation = [
  { name: "IT", value: 145000, budget: 175000 },
  { name: "Equipment", value: 272000, budget: 308000 },
  { name: "Facilities", value: 86000, budget: 110000 },
  { name: "R&D", value: 57000, budget: 77000 },
  { name: "Other", value: 34000, budget: 55000 },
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
