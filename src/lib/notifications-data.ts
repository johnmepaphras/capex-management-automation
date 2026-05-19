import { Bell, RefreshCw, CheckCircle2, XCircle, Clock, type LucideIcon } from "lucide-react";

export type NotificationType =
  | "action-required"
  | "revision"
  | "approved"
  | "rejected"
  | "reminder";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string;
  createdAt: string; // ISO
  unread: boolean;
  actionRequired?: boolean;
}

interface TypeMeta {
  icon: LucideIcon;
  ring: string;   // chip bg + text
  dot: string;    // dot color
  label: string;
}

export const TYPE_META: Record<NotificationType, TypeMeta> = {
  "action-required": {
    icon: Bell,
    ring: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
    dot: "bg-amber-500",
    label: "Action required",
  },
  revision: {
    icon: RefreshCw,
    ring: "bg-blue-500/15 text-blue-600 dark:text-blue-300",
    dot: "bg-blue-500",
    label: "Revision requested",
  },
  approved: {
    icon: CheckCircle2,
    ring: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
    dot: "bg-emerald-500",
    label: "Approved",
  },
  rejected: {
    icon: XCircle,
    ring: "bg-destructive/15 text-destructive",
    dot: "bg-destructive",
    label: "Rejected",
  },
  reminder: {
    icon: Clock,
    ring: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground",
    label: "Reminder",
  },
};

function hoursAgo(h: number): string {
  return new Date(Date.now() - h * 3_600_000).toISOString();
}

export const MOCK_NOTIFICATIONS: AppNotification[] = [
  {
    id: "n1",
    type: "action-required",
    title: "Approval needed",
    message: "Request CX-2026-0184 (Wire Drawing Machine Upgrade — Halol) is awaiting your approval.",
    link: "/approvals/CX-2026-0184",
    createdAt: hoursAgo(0.5),
    unread: true,
    actionRequired: true,
  },
  {
    id: "n2",
    type: "action-required",
    title: "Approval needed",
    message: "Request CX-2026-0182 (SAP S/4HANA Licence Renewal) is awaiting your approval.",
    link: "/approvals/CX-2026-0182",
    createdAt: hoursAgo(2),
    unread: true,
    actionRequired: true,
  },
  {
    id: "n3",
    type: "revision",
    title: "Revisions requested",
    message: "Revisions requested on Cooling Tower Retrofit — Daman Plant. Review reviewer comments.",
    link: "/my-requests/CX-2026-0179",
    createdAt: hoursAgo(5),
    unread: true,
  },
  {
    id: "n4",
    type: "approved",
    title: "Request approved",
    message: "MES Rollout — Phase 2 has been approved by CFO. Final approval recorded.",
    link: "/my-requests/CX-2026-0175",
    createdAt: hoursAgo(22),
    unread: false,
  },
  {
    id: "n5",
    type: "reminder",
    title: "Pending reminder",
    message: "Reminder: Solar Rooftop Expansion has been pending for 3 days.",
    link: "/approvals/CX-2026-0171",
    createdAt: hoursAgo(36),
    unread: true,
  },
  {
    id: "n6",
    type: "rejected",
    title: "Request rejected",
    message: "Forklift Fleet Refresh — Halol was rejected. Reason: duplicate of CX-2026-0170.",
    link: "/my-requests/CX-2026-0168",
    createdAt: hoursAgo(48),
    unread: false,
  },
  {
    id: "n7",
    type: "approved",
    title: "Request approved",
    message: "Quality Lab Spectrometer has been approved by Dept Head. Routed to CFO.",
    link: "/my-requests/CX-2026-0166",
    createdAt: hoursAgo(72),
    unread: false,
  },
  {
    id: "n8",
    type: "reminder",
    title: "Pending reminder",
    message: "Reminder: Cable Insulation Line Upgrade has been pending for 5 days.",
    link: "/approvals/CX-2026-0160",
    createdAt: hoursAgo(120),
    unread: false,
  },
];

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60_000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}