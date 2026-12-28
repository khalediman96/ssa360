import type { ExecutiveSummaryGridItem } from "@/components/dashboard-360/detail/ExecutiveSummaryIconGrid";
import {
  APPLICATION_STATUS_ILLUSTRATION_SRC,
  APPROVAL_DATE_ILLUSTRATION_SRC,
  DISABILITY_ILLUSTRATION_SRC,
  EMAIL_ILLUSTRATION_SRC,
  HEALTH_ILLUSTRATION_SRC,
  HOUSING_TYPE_ILLUSTRATION_SRC,
  executiveSummaryIllustrationClassName,
  executiveSummaryIllustrationSrc,
  MAP_ILLUSTRATION_SRC,
  PREFERRED_CHANNEL_ILLUSTRATION_SRC,
  PRIMARY_MOBILE_ILLUSTRATION_SRC,
  SSP_NUMBER_ILLUSTRATION_SRC,
  UNKNOWN_ILLUSTRATION_SRC,
} from "@/lib/360/executive-summary-illustrations";
import {
  executiveSummaryIcon,
  type ExecutiveSummaryIconKey,
} from "@/lib/360/executive-summary-icons";

export type OverviewIconRow = {
  id: string;
  label: string;
  value: string;
  valueTone?: ExecutiveSummaryGridItem["valueTone"];
  iconKey?: ExecutiveSummaryIconKey;
  /** Grow to fill leftover space on the same grid row (e.g. health condition). */
  fillRemaining?: boolean;
};

const DEFAULT_FIELD_ICONS: Record<string, ExecutiveSummaryIconKey> = {
  sspApplicationNo: "process",
  applicationStatus: "process",
  hohName: "name",
  individualRole: "process",
  creationDate: "creationSubmission",
  approvalDate: "approvalRelease",
  releaseDate: "benefitStartDate",
  householdMembers: "familyMembers",
  benefitStatus: "eligibility",
  dateOfBirth: "creationSubmission",
  primaryMobile: "process",
  email: "process",
  currentAddress: "householdIncome",
  emirateRegion: "relationshipToHoh",
  housingType: "process",
  preferredContact: "process",
  deceased: "name",
  incapacitated: "activeComplianceCases",
  personWithDisability: "process",
  healthCondition: "process",
  employmentStatus: "empowermentStatus",
  employerJobTitle: "nafisMawaheb",
  monthlySalary: "individualIncome",
  educationLevel: "empowermentStatus",
  skills: "individualIncome",
};

const FIELD_ILLUSTRATION_SRC: Record<string, string> = {
  sspApplicationNo: SSP_NUMBER_ILLUSTRATION_SRC,
  applicationStatus: APPLICATION_STATUS_ILLUSTRATION_SRC,
  approvalDate: APPROVAL_DATE_ILLUSTRATION_SRC,
  individualRole: UNKNOWN_ILLUSTRATION_SRC,
  emirateRegion: MAP_ILLUSTRATION_SRC,
  primaryMobile: PRIMARY_MOBILE_ILLUSTRATION_SRC,
  email: EMAIL_ILLUSTRATION_SRC,
  preferredContact: PREFERRED_CHANNEL_ILLUSTRATION_SRC,
  personWithDisability: DISABILITY_ILLUSTRATION_SRC,
  healthCondition: HEALTH_ILLUSTRATION_SRC,
  housingType: HOUSING_TYPE_ILLUSTRATION_SRC,
};

const FIELD_FILL_REMAINING = new Set<string>(["healthCondition"]);

export function overviewRowsToIconGrid(rows: OverviewIconRow[]): ExecutiveSummaryGridItem[] {
  return rows.map((row) => {
    const key = row.iconKey ?? DEFAULT_FIELD_ICONS[row.id] ?? "process";
    return {
      id: row.id,
      label: row.label,
      value: row.value,
      valueTone: row.valueTone,
      fillRemaining: row.fillRemaining ?? FIELD_FILL_REMAINING.has(row.id),
      illustrationSrc:
        FIELD_ILLUSTRATION_SRC[row.id] ??
        executiveSummaryIllustrationSrc(key),
      illustrationClassName: executiveSummaryIllustrationClassName(key),
      icon: executiveSummaryIcon(key),
    };
  });
}