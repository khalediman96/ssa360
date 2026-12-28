import type { ExecutiveSummaryIconKey } from "@/lib/360/executive-summary-icons";
import { TOTAL_MEMBERS_ILLUSTRATION_SRC } from "@/lib/orbit/orbit-section-illustrations";

const ORBIT_ILLUSTRATION_BASE = "/assets/images/orbit";

export const UNKNOWN_ILLUSTRATION_SRC = `${ORBIT_ILLUSTRATION_BASE}/unknown.svg`;

export const RELATIONSHIP_TO_HOH_ILLUSTRATION_SRC =
  "/assets/images/relationshiptoHOH.svg";
export const CURRENT_SSP_STATUS_ILLUSTRATION_SRC =
  "/assets/images/ssp_current_status.svg";
export const CALENDAR_ILLUSTRATION_SRC = "/assets/images/calendar.svg";
export const VERSION_ILLUSTRATION_SRC = "/assets/images/version.svg";
/** Kit filename uses the legacy spelling `assesmentoutcome.svg`. */
export const ASSESSMENT_OUTCOME_ILLUSTRATION_SRC =
  "/assets/images/assesmentoutcome.svg";
export const OPEN_COC_ILLUSTRATION_SRC = "/assets/images/OpenCOC.svg";
export const DEDUCTIONS_ILLUSTRATION_SRC = `${ORBIT_ILLUSTRATION_BASE}/deductions.svg`;
export const NAFIS_MAWAHEB_JOB_ILLUSTRATION_SRC =
  "/assets/images/NafisMawahibJob.svg";
export const NAFIS_LOGO_ILLUSTRATION_SRC =
  "/assets/images/Nafis_logo.svg";
export const MAWAHIB_ILLUSTRATION_SRC = "/assets/images/Mawahib.svg";
export const PEP_ILLUSTRATION_SRC = "/assets/images/pep.svg";

/** Wide program wordmarks (Nafis / Mawahib) — not square KPI icons. */
export const EXECUTIVE_PROGRAM_LOGO_ILLUSTRATION_CLASS =
  "executive-program-logo-illus";
export const EXECUTIVE_PROGRAM_LOGO_MAWAHIB_CLASS =
  "executive-program-logo-illus--mawaheb";

export function isExecutiveProgramLogoIllustrationSrc(src: string): boolean {
  return (
    src === NAFIS_LOGO_ILLUSTRATION_SRC || src === MAWAHIB_ILLUSTRATION_SRC
  );
}

export function executiveProgramLogoIllustrationClassNameForSrc(
  src: string,
): string | undefined {
  if (src === MAWAHIB_ILLUSTRATION_SRC) {
    return `${EXECUTIVE_PROGRAM_LOGO_ILLUSTRATION_CLASS} ${EXECUTIVE_PROGRAM_LOGO_MAWAHIB_CLASS}`;
  }
  if (src === NAFIS_LOGO_ILLUSTRATION_SRC) {
    return EXECUTIVE_PROGRAM_LOGO_ILLUSTRATION_CLASS;
  }
  return undefined;
}
/** Job offers — accepted / employed outcome (SSA kit). */
export const OFFICE_EMPLOYED_ACCEPTED_ILLUSTRATION_SRC =
  "/assets/images/Office_Employed_accepted.svg";
export const OFFICE_EMPLOYED_REJECTED_ILLUSTRATION_SRC =
  "/assets/images/Office_Employed_rejected.svg";
export const OFFICE_EMPLOYED_NOREPLY_ILLUSTRATION_SRC =
  "/assets/images/Office_Employed_noreply.svg";
export const OFFICE_EMPLOYED_NOTSUITABLE_ILLUSTRATION_SRC =
  "/assets/images/Office_Employed_notsuitable.svg";
/** Application & membership orbit illustration (RFCOC / SSP context). */
export const APPLICATION_MEMBERSHIP_ILLUSTRATION_SRC =
  `${ORBIT_ILLUSTRATION_BASE}/${encodeURIComponent("application and membeship.svg")}`;
/** SSA kit `assets/images/wealth.svg` — household total wealth KPI. */
export const WEALTH_ILLUSTRATION_SRC = "/assets/images/wealth.svg";
export const WEALTH_THRESHOLD_ILLUSTRATION_SRC =
  "/assets/images/wealth_threshold.svg";
export const THRESHOLD_OVER_ILLUSTRATION_SRC =
  "/assets/images/threshold-over.svg";
/** Payment history KPIs — SSA kit `assets/images/*.svg`. */
export const TOTAL_PAID_ILLUSTRATION_SRC = `/assets/images/${encodeURIComponent("Total Paid.svg")}`;
export const PAID_CYCLES_ILLUSTRATION_SRC = `/assets/images/${encodeURIComponent("Paid Cycle.svg")}`;
export const LAST_PAID_ILLUSTRATION_SRC = `/assets/images/${encodeURIComponent("Last paid.svg")}`;
export const TOTAL_VISITS_ILLUSTRATION_SRC = "/assets/images/total_visit.svg";
export const COMPLETED_VISITS_ILLUSTRATION_SRC =
  "/assets/images/completed_visit.svg";
export const SCHEDULED_VISITS_ILLUSTRATION_SRC = "/assets/images/scheduled.svg";
export const OVERDUE_VISITS_ILLUSTRATION_SRC = "/assets/images/delayed.svg";
export const CANCELLED_VISITS_ILLUSTRATION_SRC =
  "/assets/images/cancelled.svg";
export const SLA_AT_RISK_VISITS_ILLUSTRATION_SRC =
  "/assets/images/Sla_delayed.svg";
export const EMPOWERMENT_STATUS_ILLUSTRATION_SRC =
  "/assets/images/empowerment_status.svg";
export const EMPOWERMENT_SLA_ILLUSTRATION_SRC =
  "/assets/images/empowerment_sla.svg";
export const EDUCATION_AND_SKILLS_ILLUSTRATION_SRC =
  "/assets/images/education_and_skiolls.svg";
export const PRIMARY_MOBILE_ILLUSTRATION_SRC =
  "/assets/images/Primary-mobile.svg";
export const EMAIL_ILLUSTRATION_SRC = "/assets/images/email-illus.svg";
export const APPROVAL_DATE_ILLUSTRATION_SRC =
  "/assets/images/approval_date.svg";
export const MAP_ILLUSTRATION_SRC = "/assets/images/map-illus.svg";
export const APPLICATION_STATUS_ILLUSTRATION_SRC =
  "/assets/images/application_status.svg";
export const SSP_NUMBER_ILLUSTRATION_SRC = "/assets/images/ssp_number.svg";
export const PREFERRED_CHANNEL_ILLUSTRATION_SRC =
  "/assets/images/preferred_channel.svg";
export const DISABILITY_ILLUSTRATION_SRC = "/assets/images/disability.svg";
export const HEALTH_ILLUSTRATION_SRC = "/assets/images/health.svg";
/** Residence / housing type — kit home illustration. */
export const HOUSING_TYPE_ILLUSTRATION_SRC = "/assets/images/household.svg";
const ELIGIBLE_MEMBERS_ILLUSTRATION_FILE = "eligible members.svg";

const EXECUTIVE_SUMMARY_ILLUSTRATION_FILE: Record<
  ExecutiveSummaryIconKey,
  string
> = {
  name: "application and membeship.svg",
  sspStatus: "ssp_current_status.svg",
  role: "application and membeship.svg",
  relationshipToHoh: "relationshiptoHOH.svg",
  roleRelationship: "relationshiptoHOH.svg",
  eligibility: "Eligibility and income.svg",
  monthlyBenefit: "Benefit amount.svg",
  individualIncome: "Household income.svg",
  empowermentStatus: "empowerment.svg",
  nafisRegistration: "NafisMawahibJob.svg",
  mawahebRegistration: "NafisMawahibJob.svg",
  nafisMawaheb: "NafisMawahibJob.svg",
  activeComplianceCases: "compliance.svg",
  deductions: "deductions.svg",
  openCoc: "OpenCOC.svg",
  creationSubmission: "History.svg",
  approvalRelease: "currentsspstatus.svg",
  benefitStartDate: "calendar.svg",
  familyMembers: "Total-members.svg",
  currentBenefitAmount: "Benefit amount.svg",
  householdIncome: "Household income.svg",
  supportLine: "Benefit amount.svg",
  eligibilityStatus: "Eligibility and income.svg",
  process: "application and membeship.svg",
  paymentHold: "payment on hold.svg",
  fundRecovery: "fund recovery.svg",
  combinedWealth: "wealth and assets.svg",
  wealthThreshold: "wealth_threshold.svg",
  thresholdExceeded: "wealth and assets.svg",
  totalPaid: "Benefit amount.svg",
  paidCycles: "Benefit amount.svg",
  lastPaid: "History.svg",
  totalVisits: "total_visit.svg",
  completedVisits: "completed_visit.svg",
  scheduledVisits: "scheduled.svg",
  overdueVisits: "delayed.svg",
  cancelledVisits: "cancelled.svg",
  slaAtRiskVisits: "Sla_delayed.svg",
};

export type ExecutiveStatIllustrationTheme =
  | "payment"
  | "visit"
  | "financial"
  | "generic";

const STAT_THEME_FILE: Record<ExecutiveStatIllustrationTheme, string> = {
  payment: "Benefit amount.svg",
  visit: "Group 7517.svg",
  financial: "Eligibility and income.svg",
  generic: "unknown.svg",
};

export function executiveSummaryIllustrationSrc(
  key: ExecutiveSummaryIconKey,
): string {
  if (key === "familyMembers") {
    return TOTAL_MEMBERS_ILLUSTRATION_SRC;
  }
  if (key === "relationshipToHoh") {
    return RELATIONSHIP_TO_HOH_ILLUSTRATION_SRC;
  }
  if (key === "sspStatus") {
    return CURRENT_SSP_STATUS_ILLUSTRATION_SRC;
  }
  if (key === "openCoc") {
    return OPEN_COC_ILLUSTRATION_SRC;
  }
  if (key === "deductions") {
    return DEDUCTIONS_ILLUSTRATION_SRC;
  }
  if (key === "benefitStartDate" || key === "creationSubmission") {
    return CALENDAR_ILLUSTRATION_SRC;
  }
  if (key === "approvalRelease") {
    return OPEN_COC_ILLUSTRATION_SRC;
  }
  if (key === "nafisRegistration") {
    return NAFIS_LOGO_ILLUSTRATION_SRC;
  }
  if (key === "mawahebRegistration") {
    return MAWAHIB_ILLUSTRATION_SRC;
  }
  if (key === "nafisMawaheb") {
    return NAFIS_MAWAHEB_JOB_ILLUSTRATION_SRC;
  }
  if (key === "roleRelationship") {
    return RELATIONSHIP_TO_HOH_ILLUSTRATION_SRC;
  }
  if (key === "combinedWealth") {
    return WEALTH_ILLUSTRATION_SRC;
  }
  if (key === "wealthThreshold") {
    return WEALTH_THRESHOLD_ILLUSTRATION_SRC;
  }
  if (key === "thresholdExceeded") {
    return THRESHOLD_OVER_ILLUSTRATION_SRC;
  }
  if (key === "totalPaid") {
    return TOTAL_PAID_ILLUSTRATION_SRC;
  }
  if (key === "paidCycles") {
    return PAID_CYCLES_ILLUSTRATION_SRC;
  }
  if (key === "lastPaid") {
    return LAST_PAID_ILLUSTRATION_SRC;
  }
  if (key === "totalVisits") {
    return TOTAL_VISITS_ILLUSTRATION_SRC;
  }
  if (key === "completedVisits") {
    return COMPLETED_VISITS_ILLUSTRATION_SRC;
  }
  if (key === "scheduledVisits") {
    return SCHEDULED_VISITS_ILLUSTRATION_SRC;
  }
  if (key === "overdueVisits") {
    return OVERDUE_VISITS_ILLUSTRATION_SRC;
  }
  if (key === "cancelledVisits") {
    return CANCELLED_VISITS_ILLUSTRATION_SRC;
  }
  if (key === "slaAtRiskVisits") {
    return SLA_AT_RISK_VISITS_ILLUSTRATION_SRC;
  }
  const file =
    EXECUTIVE_SUMMARY_ILLUSTRATION_FILE[key] ?? "unknown.svg";
  return `${ORBIT_ILLUSTRATION_BASE}/${encodeURIComponent(file)}`;
}

/** Name / HOH cards use member avatars from `/assets/images` instead of orbit art. */
export function executiveSummaryUsesAvatar(
  key: ExecutiveSummaryIconKey,
): boolean {
  return key === "name";
}

/** Per-field illustration sizing (e.g. tall kit SVGs). */
export function executiveSummaryIllustrationClassName(
  key: ExecutiveSummaryIconKey,
): string | undefined {
  if (key === "relationshipToHoh") {
    return "executive-summary-icon-card__illustration--relationship";
  }
  if (key === "familyMembers") {
    return "executive-summary-icon-card__illustration--kit-kpi";
  }
  if (
    key === "combinedWealth" ||
    key === "wealthThreshold" ||
    key === "thresholdExceeded"
  ) {
    return "executive-summary-icon-card__illustration--wealth-stat";
  }
  if (key === "nafisRegistration") {
    return EXECUTIVE_PROGRAM_LOGO_ILLUSTRATION_CLASS;
  }
  if (key === "mawahebRegistration") {
    return `${EXECUTIVE_PROGRAM_LOGO_ILLUSTRATION_CLASS} ${EXECUTIVE_PROGRAM_LOGO_MAWAHIB_CLASS}`;
  }
  return undefined;
}

export function executiveStatIllustrationSrc(
  theme: ExecutiveStatIllustrationTheme = "generic",
): string {
  const file = STAT_THEME_FILE[theme];
  return `${ORBIT_ILLUSTRATION_BASE}/${encodeURIComponent(file)}`;
}