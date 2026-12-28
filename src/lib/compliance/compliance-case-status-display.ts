import type { ComplianceCase, ComplianceCaseStatus } from "@/types/360.types";

export type ComplianceCaseStatusTone =
  | "open"
  | "review"
  | "returned"
  | "action"
  | "closed"
  | "rejected"
  | "cancelled"
  | "draft";

const TERMINAL: ComplianceCaseStatus[] = ["Closed", "Rejected", "Cancelled"];

/** Map legacy demo strings to canonical SSP compliance case statuses. */
export function normalizeComplianceCaseStatus(
  status: ComplianceCaseStatus | string,
): ComplianceCaseStatus {
  switch (status) {
    case "Active":
      return "OpenActive";
    case "Under Investigation":
      return "UnderReview";
    default:
      return status as ComplianceCaseStatus;
  }
}

export function complianceCaseStatusTone(
  status: ComplianceCaseStatus | string,
): ComplianceCaseStatusTone {
  switch (normalizeComplianceCaseStatus(status)) {
    case "OpenActive":
      return "open";
    case "UnderReview":
      return "review";
    case "ReturnedToCaseManager":
      return "returned";
    case "ActionRequired":
      return "action";
    case "Closed":
      return "closed";
    case "Rejected":
      return "rejected";
    case "Cancelled":
      return "cancelled";
    case "Draft":
      return "draft";
    default:
      return "review";
  }
}

export type ComplianceCaseStatusLabelKey =
  | "openActive"
  | "underReview"
  | "returnedToCaseManager"
  | "actionRequired"
  | "closed"
  | "rejected"
  | "cancelled"
  | "draft";

const STATUS_LABELS: Record<
  ComplianceCaseStatus,
  { en: string; ar: string }
> = {
  OpenActive: { en: "Open / Active", ar: "مفتوح / نشط" },
  UnderReview: {
    en: "Under Review / In Progress",
    ar: "قيد المراجعة / قيد المعالجة",
  },
  ReturnedToCaseManager: {
    en: "Returned to Case Manager",
    ar: "مُعاد إلى مدير الحالة",
  },
  ActionRequired: {
    en: "Pending Response",
    ar: "بانتظار الرد",
  },
  Closed: { en: "Closed", ar: "مغلق" },
  Rejected: { en: "Rejected", ar: "مرفوض" },
  Cancelled: { en: "Cancelled", ar: "ملغى" },
  Draft: { en: "Draft", ar: "مسودة" },
};

export function complianceCaseStatusLabel(
  status: ComplianceCaseStatus | string,
  locale: string,
): string {
  const key = normalizeComplianceCaseStatus(status);
  const row = STATUS_LABELS[key];
  if (!row) return String(status);
  return locale === "ar" ? row.ar : row.en;
}

export function complianceCaseStatusLabelKey(
  status: ComplianceCaseStatus | string,
): ComplianceCaseStatusLabelKey {
  switch (normalizeComplianceCaseStatus(status)) {
    case "OpenActive":
      return "openActive";
    case "UnderReview":
      return "underReview";
    case "ReturnedToCaseManager":
      return "returnedToCaseManager";
    case "ActionRequired":
      return "actionRequired";
    case "Closed":
      return "closed";
    case "Rejected":
      return "rejected";
    case "Cancelled":
      return "cancelled";
    case "Draft":
      return "draft";
    default:
      return "underReview";
  }
}

export function isOpenComplianceCaseStatus(
  status: ComplianceCaseStatus | string,
): boolean {
  return !TERMINAL.includes(normalizeComplianceCaseStatus(status));
}

export function isOpenComplianceCase(c: ComplianceCase): boolean {
  return isOpenComplianceCaseStatus(c.currentStatus);
}

export function filterOpenComplianceCases(
  cases: ComplianceCase[] | undefined,
): ComplianceCase[] {
  return (cases ?? []).filter(isOpenComplianceCase);
}

/** Highest-priority open case status for an SSP application (demo / rollup). */
export function complianceStatusForApplication(
  applicationNumber: string,
  cases: ComplianceCase[] | undefined,
): ComplianceCaseStatus | null {
  const open = (cases ?? []).filter(
    (c) =>
      c.relatedApplication === applicationNumber &&
      isOpenComplianceCaseStatus(c.currentStatus),
  );
  if (!open.length) return null;
  const priority: ComplianceCaseStatus[] = [
    "ActionRequired",
    "ReturnedToCaseManager",
    "OpenActive",
    "UnderReview",
    "Draft",
  ];
  for (const p of priority) {
    if (open.some((c) => normalizeComplianceCaseStatus(c.currentStatus) === p)) {
      return p;
    }
  }
  return normalizeComplianceCaseStatus(open[0]!.currentStatus);
}