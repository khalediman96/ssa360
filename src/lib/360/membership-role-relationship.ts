import { pickLocalized } from "@/lib/utils/localized";
import type { SspApplicationMembership } from "@/types/360.types";

export type RoleRelationshipLabels = {
  roleHead: string;
  roleMember: string;
  relationshipSelf: string;
};

function isSelfMarked(relationship: string): boolean {
  const lower = relationship.toLowerCase();
  return (
    lower.includes("(self)") ||
    /\bself\b/.test(lower) ||
    relationship.includes("نفسه")
  );
}

function isHeadOfHouseholdPhrase(relationship: string): boolean {
  const lower = relationship.toLowerCase();
  return (
    lower.includes("head of household") || relationship.includes("رب الأسرة")
  );
}

/** Executive summary: role · relationship without HOH duplication. */
export function formatRoleRelationshipLineForLocale(
  membership: SspApplicationMembership | undefined,
  locale: string,
  labels: RoleRelationshipLabels,
): string {
  if (!membership) return "—";

  const relationship = pickLocalized(membership.relationshipToHoh, locale).trim();
  const roleLabel =
    membership.individualRole === "Head of Household"
      ? labels.roleHead
      : membership.individualRole === "Family Member"
        ? labels.roleMember
        : "";

  if (membership.individualRole === "Head of Household") {
    if (!relationship) return roleLabel || "—";
    if (isSelfMarked(relationship)) {
      return `${labels.roleHead} · ${labels.relationshipSelf}`;
    }
    if (isHeadOfHouseholdPhrase(relationship)) {
      return labels.roleHead;
    }
    return roleLabel || relationship;
  }

  if (roleLabel && relationship) return `${roleLabel} · ${relationship}`;
  return roleLabel || relationship || "—";
}

/** Application card: "Family Member (Son)" style. */
export function formatIndividualRoleParenLine(
  membership: SspApplicationMembership,
  locale: string,
  labels: RoleRelationshipLabels & {
    roleHeadShort: string;
    roleMemberShort: string;
  },
): string {
  const shortRole =
    membership.individualRole === "Head of Household"
      ? labels.roleHeadShort
      : labels.roleMemberShort;

  if (membership.individualRole === "Head of Household") {
    const relationship = pickLocalized(membership.relationshipToHoh, locale).trim();
    if (isSelfMarked(relationship)) {
      return `${labels.roleHeadShort} (${labels.relationshipSelf})`;
    }
    if (isHeadOfHouseholdPhrase(relationship)) {
      return labels.roleHeadShort;
    }
  }

  const relationship = pickLocalized(membership.relationshipToHoh, locale);
  return `${shortRole} (${relationship})`;
}