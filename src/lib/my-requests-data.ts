import type { Submission, SubmissionStatus } from "./approvals-data";
import { submissions } from "./approvals-data";

export interface MyRequest extends Submission {
  reviewerComment?: string;
  reviewerName?: string;
  reviewerRole?: string;
  reviewedOn?: string;
  revisionSection?: "general" | "justification" | "financial" | "risk" | "documents";
  approvedOn?: string;
  finalApprover?: string;
  rejectedOn?: string;
}

function clone(id: string, overrides: Partial<MyRequest>): MyRequest {
  const base = submissions.find((s) => s.id === id)!;
  return { ...base, ...overrides } as MyRequest;
}

/** All requests authored by the current user. */
export const myRequests: MyRequest[] = [
  // Drafts
  {
    ...submissions[0],
    id: "CPX-2026-DR07",
    project: "Halol Plant — Air Compressor Upgrade",
    status: "Draft",
    submittedOn: "—",
    daysWaiting: 0,
    currentStep: 1,
    amount: 0,
    currentStageLabel: "Draft — not submitted",
  } as MyRequest,
  {
    ...submissions[0],
    id: "CPX-2026-DR06",
    project: "IT Helpdesk — Ticketing Platform Refresh",
    category: "IT Infrastructure",
    department: "IT",
    status: "Draft",
    submittedOn: "—",
    daysWaiting: 0,
    currentStep: 1,
    amount: 48_00_00_000,
    currentStageLabel: "Draft — not submitted",
  } as MyRequest,

  // Pending (in progress)
  clone("CPX-2026-0418", {}),
  clone("CPX-2026-0414", {}),
  clone("CPX-2026-0420", {}),
  clone("CPX-2026-0422", {}),

  // Revision requested
  clone("CPX-2026-0411", {
    reviewerComment:
      "Please add a 5-year operations & maintenance estimate, and clarify the PPA structure with the solar EPC vendor. The current model assumes flat tariffs which should be revisited.",
    reviewerName: "Arjun Malhotra",
    reviewerRole: "Department Head",
    reviewedOn: "13 May 2026",
    revisionSection: "financial",
  }),

  // Approved (multiple)
  clone("CPX-2026-0398", {
    approvedOn: "06 May 2026",
    finalApprover: "Gaurav Sethi · CFO",
  }),
  clone("CPX-2026-0395", {
    approvedOn: "04 May 2026",
    finalApprover: "Arjun Malhotra · Department Head",
  }),
  clone("CPX-2026-0389", {
    approvedOn: "01 May 2026",
    finalApprover: "Gaurav Sethi · CFO",
  }),

  // Rejected
  clone("CPX-2026-0409", {
    reviewerComment:
      "Insufficient utilisation forecast — the proposed spectrometer is being used by an existing lab at less than 40% capacity. Suggest sharing arrangement before procuring a new unit.",
    reviewerName: "Gaurav Sethi",
    reviewerRole: "CFO",
    reviewedOn: "08 May 2026",
    rejectedOn: "08 May 2026",
  }),
];

export function getMyRequest(id: string) {
  return myRequests.find((r) => r.id === id);
}

export const MY_REQUEST_STATUSES: { value: SubmissionStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Draft", label: "Draft" },
  { value: "Pending", label: "Pending Approval" },
  { value: "Approved", label: "Approved" },
  { value: "Rejected", label: "Rejected" },
  { value: "Revision Requested", label: "Revision Requested" },
];

export function myRequestStats() {
  return {
    total: myRequests.length,
    approved: myRequests.filter((r) => r.status === "Approved").length,
    pending: myRequests.filter((r) => r.status === "Pending").length,
    revision: myRequests.filter((r) => r.status === "Revision Requested").length,
  };
}