import type { EmpowermentOffer, HouseholdMemberRow } from "@/types/360.types";

export type EmpowermentMemberStatusLabelT = (
  key: "activatable" | "nonActivatable" | "notApplicable",
) => string;

export function empowermentMemberStatusLabel(
  status: HouseholdMemberRow["empowermentStatus"],
  locale: string,
): string {
  const ar = locale === "ar";
  if (status === "Activatable") return ar ? "قابل للتمكين" : "Activatable";
  if (status === "Non-Activatable") {
    return ar ? "غير قابل للتمكين" : "Non-Activatable";
  }
  return ar ? "—" : "N/A";
}

export function empowermentMemberStatusLabelI18n(
  status: HouseholdMemberRow["empowermentStatus"],
  t: EmpowermentMemberStatusLabelT,
): string {
  if (status === "Activatable") return t("activatable");
  if (status === "Non-Activatable") return t("nonActivatable");
  return t("notApplicable");
}

export function empowermentActivatableStatusLabel(
  status: "Activatable" | "Non-Activatable",
  locale: string,
): string {
  return empowermentMemberStatusLabel(status, locale);
}

export type JobOfferResponseFilter = "all" | EmpowermentOffer["response"];

export function jobOfferMatchesResponseFilter(
  response: EmpowermentOffer["response"],
  filter: JobOfferResponseFilter,
): boolean {
  if (filter === "all") return true;
  return response === filter;
}

export function empowermentOfferResponseTone(
  response: EmpowermentOffer["response"],
): "success" | "warning" | "danger" | "neutral" {
  switch (response) {
    case "Accepted":
      return "success";
    case "Rejected":
      return "danger";
    case "Unsuitable":
      return "warning";
    default:
      return "neutral";
  }
}

export function empowermentOfferResponseLabel(
  response: EmpowermentOffer["response"],
  locale: string,
): string {
  const ar = locale === "ar";
  switch (response) {
    case "Accepted":
      return ar ? "مقبول" : "Accepted";
    case "Rejected":
      return ar ? "مرفوض" : "Rejected";
    case "Unsuitable":
      return ar ? "غير مناسب" : "Unsuitable";
    case "No Response":
      return ar ? "لا رد" : "No response";
    default:
      return response;
  }
}

export function pepStatusTone(
  status: "Completed" | "Not Completed" | "In Progress",
): "success" | "warning" | "neutral" {
  switch (status) {
    case "Completed":
      return "success";
    case "In Progress":
      return "warning";
    default:
      return "neutral";
  }
}

export function empowermentSlaZoneTone(
  zone: "GREEN" | "AMBER" | "RED",
): "success" | "warning" | "danger" {
  switch (zone) {
    case "GREEN":
      return "success";
    case "AMBER":
      return "warning";
    default:
      return "danger";
  }
}

/** Localized display names for national empowerment systems (UI labels). */
export function localizeProgramName(system: string, locale: string): string {
  const normalized = system.trim().toLowerCase();
  if (normalized === "nafis") {
    return locale === "ar" ? "نافس" : "Nafis";
  }
  if (normalized === "mawaheb") {
    return locale === "ar" ? "مواهب" : "Mawaheb";
  }
  return system;
}

/** Nafis / Mawaheb registration status — binary only in executive UI. */
export function programRegistrationStatusLabel(
  registered: boolean,
  locale: string,
): string {
  if (registered) {
    return locale === "ar" ? "مسجل" : "Registered";
  }
  return locale === "ar" ? "غير مسجل" : "Not registered";
}

export function empowermentSlaZoneMessage(
  zone: "GREEN" | "AMBER" | "RED",
  ruleThresholdDays: number,
  t: (key: string, values?: { days: number }) => string,
): string {
  if (zone === "GREEN") return t("slaZoneGreen", { days: ruleThresholdDays });
  if (zone === "AMBER") return t("slaZoneAmber", { days: ruleThresholdDays });
  return t("slaZoneRed", { days: ruleThresholdDays });
}