import type { HouseholdMemberRow } from "@/types/360.types";
import type { MemberAvatarInput } from "@/lib/orbit/member-avatar";

export type MemberBenefitEligibility = "Eligible" | "Ineligible";

/** Benefit eligibility for table display (matches executive household member grid). */
export function memberBenefitEligibility(
  member: HouseholdMemberRow,
): MemberBenefitEligibility {
  if (member.status !== "Active") return "Ineligible";
  return member.attributedBenefit > 0 ? "Eligible" : "Ineligible";
}

export function maskHouseholdMemberEid(eid: string): string {
  const parts = eid.split("-");
  if (parts.length < 4) return eid;
  return `${parts[0]}-${parts[1]}-•••••••-${parts[parts.length - 1]}`;
}

export function householdMemberAvatarInput(
  member: HouseholdMemberRow,
): MemberAvatarInput {
  return {
    age: member.age,
    gender: member.gender,
    nationality: member.nationality,
  };
}