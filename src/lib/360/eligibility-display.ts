/** Benefit / assessment eligibility labels (EN data codes → UI copy). */

export type EligibilityStatusCode =
  | "Eligible"
  | "Not Eligible"
  | "Under Review"
  | "Ineligible";

export type EligibilityStatusLabelT = (
  key: "eligible" | "notEligible" | "underReview",
) => string;

export function eligibilityStatusLabel(
  status: string,
  locale: string,
): string {
  const ar = locale === "ar";
  switch (status) {
    case "Eligible":
      return ar ? "مؤهل" : "Eligible";
    case "Not Eligible":
    case "Ineligible":
      return ar ? "غير مؤهل" : "Not Eligible";
    case "Under Review":
      return ar ? "قيد المراجعة" : "Under Review";
    default:
      return status;
  }
}

export function eligibilityStatusLabelI18n(
  status: string,
  t: EligibilityStatusLabelT,
): string {
  switch (status) {
    case "Eligible":
      return t("eligible");
    case "Not Eligible":
    case "Ineligible":
      return t("notEligible");
    case "Under Review":
      return t("underReview");
    default:
      return status;
  }
}