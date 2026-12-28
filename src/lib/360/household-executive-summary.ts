import type {
  Household360Record,
  HouseholdApplicationSummary,
} from "@/types/360.types";
import { pickLocalized } from "@/lib/utils/localized";
import { formatAed } from "@/lib/utils/formatters";
import type { HouseholdExecutiveFieldKey } from "@/lib/360/executive-summary-icons";
import {
  fundRecoverySummaryText,
  paymentHoldSummaryText,
} from "@/lib/360/executive-summary-holds";
import { eligibilityStatusLabel } from "@/lib/360/eligibility-display";

export type HouseholdExecutiveSummaryItem = {
  key: HouseholdExecutiveFieldKey;
  value: string;
};

export type HouseholdSummaryFormatters = {
  none: string;
  eligibilityLine: (status: string, assessmentDate: string) => string;
  paymentHoldLine: (since: string, holdNumber: string) => string;
  fundRecoveryLine: (amountFormatted: string, caseNumber: string) => string;
};

function joinDualDates(a: string, b: string, none: string): string {
  const left = a?.trim();
  const right = b?.trim();
  if (!left && !right) return none;
  if (!left) return right;
  if (!right) return left;
  return `${left} · ${right}`;
}

function familyMemberCount(
  hh: Household360Record,
  summary?: HouseholdApplicationSummary,
): number {
  const fromMembers = hh.members.length;
  if (summary) {
    const fromSummary =
      summary.eligibleMembers + summary.ineligibleMembers;
    return fromSummary > 0 ? fromSummary : fromMembers;
  }
  return fromMembers;
}

function supportLineAmount(hh: Household360Record): number | null {
  if (hh.supportLineAmount != null && hh.supportLineAmount > 0) {
    return hh.supportLineAmount;
  }
  const threshold = hh.eligibility.eligibilityThreshold;
  return threshold > 0 ? threshold : null;
}

const DEFAULT_FORMATTERS: HouseholdSummaryFormatters = {
  none: "—",
  eligibilityLine: (status, assessmentDate) =>
    `${status} · assessed ${assessmentDate}`,
  paymentHoldLine: (since, holdNumber) =>
    `Active · since ${since} (${holdNumber})`,
  fundRecoveryLine: (amountFormatted, caseNumber) =>
    `${amountFormatted} remaining (${caseNumber})`,
};

/** Application summary cards aligned to executive household brief (lifecycle, amounts, eligibility). */
export function buildHouseholdExecutiveSummaryItems(
  hh: Household360Record,
  locale: string,
  summary?: HouseholdApplicationSummary,
  formatters: HouseholdSummaryFormatters = DEFAULT_FORMATTERS,
): HouseholdExecutiveSummaryItem[] {
  const supportAmount = supportLineAmount(hh);
  const processText = summary?.applicationProcess
    ? pickLocalized(summary.applicationProcess, locale)
    : pickLocalized(hh.applicationType, locale);

  return [
    {
      key: "creationSubmission",
      value: joinDualDates(
        hh.creationDate,
        hh.submissionDate,
        formatters.none,
      ),
    },
    {
      key: "approvalRelease",
      value: joinDualDates(hh.approvalDate, hh.releaseDate, formatters.none),
    },
    {
      key: "benefitStartDate",
      value: hh.benefitStartDate?.trim() || formatters.none,
    },
    {
      key: "familyMembers",
      value: String(familyMemberCount(hh, summary)),
    },
    {
      key: "currentBenefitAmount",
      value: formatAed(hh.financials.totalBenefitAmount),
    },
    {
      key: "householdIncome",
      value: formatAed(hh.financials.totalHouseholdIncome),
    },
    {
      key: "supportLine",
      value: supportAmount != null ? formatAed(supportAmount) : pickLocalized(hh.supportLine, locale),
    },
    {
      key: "eligibilityStatus",
      value: formatters.eligibilityLine(
        eligibilityStatusLabel(hh.eligibility.status, locale),
        hh.eligibility.assessmentDate,
      ),
    },
    {
      key: "process",
      value: processText,
    },
    {
      key: "paymentHold",
      value: paymentHoldSummaryText(hh.paymentHolds, summary, locale, {
        none: formatters.none,
        paymentHoldLine: formatters.paymentHoldLine,
      }),
    },
    {
      key: "fundRecovery",
      value: fundRecoverySummaryText(
        hh.fundRecovery,
        locale,
        {
          none: formatters.none,
          fundRecoveryLine: formatters.fundRecoveryLine,
        },
        summary,
      ),
    },
  ];
}