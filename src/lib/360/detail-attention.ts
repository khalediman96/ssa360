import type {
  DeductionItem,
  HomeVisitRecord,
  RejectCase,
} from "@/types/360.types";
import {
  filterOpenComplianceCases,
  isOpenComplianceCase,
} from "@/lib/compliance/compliance-case-status-display";

export type DetailAttentionTone = "action" | "attention";

export { filterOpenComplianceCases, isOpenComplianceCase };

export function isActiveRejectCase(c: RejectCase): boolean {
  return c.currentStatus !== "Closed";
}

export function filterActiveRejectCases(cases: RejectCase[]): RejectCase[] {
  return cases.filter(isActiveRejectCase);
}

export function hasActiveDeductions(
  deductions: DeductionItem[] | undefined,
): boolean {
  return (deductions ?? []).some((d) => d.isActive);
}

export type HomeVisitSectionId =
  | "overview"
  | "schedule"
  | "officer"
  | "findings"
  | "evidence";

export function homeVisitSectionAttention(
  visit: HomeVisitRecord,
): Partial<Record<HomeVisitSectionId, DetailAttentionTone>> {
  if (!visit.followUpRequired) return {};

  const tone: DetailAttentionTone = "attention";
  const sections: Partial<Record<HomeVisitSectionId, DetailAttentionTone>> = {
    findings: tone,
  };

  if (visit.status !== "Completed" && visit.status !== "Cancelled") {
    sections.schedule = tone;
  }

  if (visit.addressMatchesProfile === false) {
    sections.officer = tone;
  }

  if (
    visit.housingVerification === "FurtherReviewNeeded" ||
    visit.housingVerification === "DiscrepancyFound" ||
    (visit.discrepancies?.length ?? 0) > 0
  ) {
    sections.findings = tone;
  }

  return sections;
}

export function homeVisitFollowUpSectionOrder(
  map: Partial<Record<HomeVisitSectionId, DetailAttentionTone>>,
): HomeVisitSectionId[] {
  const order: HomeVisitSectionId[] = [
    "schedule",
    "officer",
    "findings",
    "evidence",
    "overview",
  ];
  return order.filter((id) => map[id] != null);
}