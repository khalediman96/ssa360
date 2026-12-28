import type {
  Household360Record,
  Individual360Record,
  IndividualProfile,
  SspApplicationMembership,
} from "@/types/360.types";
import { getIndividualByEid } from "@/data/360.data";
import { pickLocalized } from "@/lib/utils/localized";

export function formatApplicationVersion(version: string, locale = "en"): string {
  const n = version.replace(/^v/i, "").trim();
  if (!n) return locale === "ar" ? "إصدار —" : "Version —";
  return locale === "ar" ? `إصدار ${n}` : `Version ${n}`;
}

/** Days since submission; supports DD/MM/YYYY and ISO dates. */
export function daysSinceSubmission(dateStr: string): number | null {
  const slash = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const d = slash
    ? new Date(+slash[3], +slash[2] - 1, +slash[1])
    : new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  const diffMs = Date.now() - d.getTime();
  return Math.max(0, Math.floor(diffMs / (24 * 60 * 60 * 1000)));
}

export function shortenApplicationType(type: string): string {
  return type.replace(/^Standard\s+/i, "").trim();
}

/** Last token of the localized full name, with hyphens normalized to spaces. */
export function householdSurnameFromFullName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  const surname = parts[parts.length - 1] ?? fullName;
  return surname.replace(/-/g, " ");
}

export function householdBannerLabel(hohName: string, householdWord = "household"): string {
  return `${householdSurnameFromFullName(hohName)} ${householdWord}`;
}

export function personBannerLabel(fullName: string): string {
  return fullName.trim();
}

export function householdBenefitStatus(
  record: Household360Record,
): "Active" | "Suspended" | "Stopped" {
  if (record.currentStatus === "Suspended") return "Suspended";
  if (record.currentStatus === "Closed") return "Stopped";
  return "Active";
}

export function resolveHouseholdLocation(
  record: Household360Record,
  locale: string,
): { emirate: string; region: string } {
  const profile = getIndividualByEid(record.hohEid)?.profile;
  if (!profile) {
    return { emirate: "—", region: "—" };
  }
  return {
    emirate: pickLocalized(profile.emirate, locale),
    region: pickLocalized(profile.region, locale),
  };
}

export function activeApplication(record: Individual360Record) {
  return (
    record.applications.find((a) => a.isCurrentActive) ?? record.applications[0]
  );
}

export function isUaeNationalityLabel(nationality: string): boolean {
  return /united arab emirates|u\.?\s*a\.?\s*e\.?|الإمارات/i.test(nationality);
}

export function individualDemographicsLine(
  profile: IndividualProfile,
  locale: string,
  ageLabel: string,
  nationalityShort: string,
): string {
  const gender = pickLocalized(profile.gender, locale);
  const marital = pickLocalized(profile.maritalStatus, locale);
  return `${ageLabel} · ${gender} · ${nationalityShort} · ${marital}`;
}

export function individualMembershipLine(
  app: SspApplicationMembership,
  locale: string,
  labels: {
    headOfHousehold: string;
    familyMember: string;
    relationshipToHohName: (relationship: string, hohName: string) => string;
  },
): string {
  const hohName = pickLocalized(app.hohName, locale);
  if (app.individualRole === "Head of Household") {
    return `${hohName} · ${labels.headOfHousehold}`;
  }
  const relationship = pickLocalized(app.relationshipToHoh, locale);
  return `${labels.relationshipToHohName(relationship, hohName)} · ${labels.familyMember}`;
}