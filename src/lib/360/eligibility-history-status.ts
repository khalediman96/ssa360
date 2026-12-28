import type { EligibilityAssessmentHistoryItem } from "@/types/360.types";
import type { MemberTableChipTone } from "@/components/dashboard-360/detail/MemberTableChip";

export function eligibilityHistoryStatusTone(
  status: EligibilityAssessmentHistoryItem["status"],
): MemberTableChipTone {
  if (status === "Eligible") return "positive";
  if (status === "Not Eligible") return "negative";
  return "neutral";
}