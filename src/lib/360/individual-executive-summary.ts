import type { Individual360Record } from "@/types/360.types";
import type { RolePermissions } from "@/lib/auth/rbac";
import { programRegistrationStatusLabel } from "@/lib/360/empowerment-display";
import { pickLocalized } from "@/lib/utils/localized";
import { formatAed } from "@/lib/utils/formatters";
import {
  fundRecoveryPercentSummaryText,
  openFundRecoveryCase,
  paymentHoldSummaryText,
} from "@/lib/360/executive-summary-holds";
import { formatRoleRelationshipLineForLocale } from "@/lib/360/membership-role-relationship";
import { filterOpenComplianceCases } from "@/lib/compliance/compliance-case-status-display";
import { eligibilityStatusLabel } from "@/lib/360/eligibility-display";

export type IndividualExecutiveFieldKey =
  | "sspStatus"
  | "roleRelationship"
  | "eligibility"
  | "monthlyBenefit"
  | "individualIncome"
  | "empowermentStatus"
  | "nafisMawaheb"
  | "activeComplianceCases"
  | "deductions"
  | "openCoc"
  | "paymentHold"
  | "fundRecovery";

export type IndividualExecutiveSummaryItem = {
  key: IndividualExecutiveFieldKey;
  value: string;
  valueTone?: "positive" | "negative" | "warning";
};

export type IndividualSummaryFormatters = {
  none: string;
  restricted: string;
  roleHead: string;
  roleMember: string;
  relationshipSelf: string;
  paymentHoldLine: (since: string, holdNumber: string) => string;
  fundRecoveryLine: (amountFormatted: string, percent: number) => string;
};

const DEFAULT_FORMATTERS: Omit<
  IndividualSummaryFormatters,
  "none" | "restricted" | "roleHead" | "roleMember" | "relationshipSelf"
> = {
  paymentHoldLine: (since, holdNumber) =>
    `Active · since ${since} (${holdNumber})`,
  fundRecoveryLine: (amount, percent) =>
    `${amount} remaining (${percent}%)`,
};

function eligibilityTone(
  status: string,
): IndividualExecutiveSummaryItem["valueTone"] | undefined {
  const s = status.trim().toLowerCase();
  if (s === "not eligible" || s === "ineligible") return "negative";
  if (s === "eligible" || s.startsWith("eligible")) return "positive";
  return undefined;
}

export function buildIndividualExecutiveSummaryItems(
  record: Individual360Record,
  locale: string,
  perms: RolePermissions,
  formatters: IndividualSummaryFormatters,
): IndividualExecutiveSummaryItem[] {
  const activeApp = record.applications.find((a) => a.isCurrentActive);
  const openCocs = record.cocHistory.filter((c) => c.currentStatus === "Open");
  const activeCases = filterOpenComplianceCases(record.complianceCases);
  const activeDeductions =
    record.deductions?.filter((d) => d.isActive) ?? [];
  const monthlyDedTotal = activeDeductions.reduce(
    (s, d) => s + d.monthlyDeduction,
    0,
  );

  const nafis = record.empowerment.nafis;
  const mawaheb = record.empowerment.mawaheb;
  const nafisLabel = programRegistrationStatusLabel(nafis.registered, locale);
  const mawahebLabel = programRegistrationStatusLabel(
    mawaheb.registered,
    locale,
  );

  const paymentHold = paymentHoldSummaryText(
    record.paymentHolds,
    undefined,
    locale,
    {
      none: formatters.none,
      paymentHoldLine: formatters.paymentHoldLine,
    },
  );
  const fundRecovery = fundRecoveryPercentSummaryText(
    record.fundRecovery,
    {
      none: formatters.none,
      fundRecoveryLine: formatters.fundRecoveryLine,
    },
    record.profile.eid,
  );

  const eligibilityStatus = record.eligibility.status;

  return [
    {
      key: "sspStatus",
      value: activeApp
        ? `${activeApp.applicationStatus} · ${activeApp.benefitStatus}`
        : formatters.none,
    },
    {
      key: "roleRelationship",
      value: formatRoleRelationshipLineForLocale(
        activeApp,
        locale,
        formatters,
      ),
    },
    {
      key: "eligibility",
      value: eligibilityStatusLabel(eligibilityStatus, locale),
      valueTone: eligibilityTone(eligibilityStatus),
    },
    {
      key: "monthlyBenefit",
      value: formatAed(record.benefits.householdLevel.netPayableBenefit),
    },
    {
      key: "individualIncome",
      value: perms.canViewIncome
        ? formatAed(record.income.totalMonthlyIncome)
        : formatters.restricted,
    },
    {
      key: "empowermentStatus",
      value: pickLocalized(
        record.empowerment.currentEmpowermentStatus,
        locale,
      ),
    },
    {
      key: "nafisMawaheb",
      value: `${nafisLabel} / ${mawahebLabel}`,
    },
    {
      key: "activeComplianceCases",
      value: !perms.canViewCompliance
        ? formatters.restricted
        : activeCases.length > 0
          ? String(activeCases.length)
          : formatters.none,
    },
    {
      key: "deductions",
      value: !perms.canViewDeductions
        ? formatters.restricted
        : monthlyDedTotal > 0
          ? `${formatAed(monthlyDedTotal)} / ${locale === "ar" ? "شهرياً" : "mo"}`
          : formatters.none,
    },
    {
      key: "openCoc",
      value:
        openCocs.length > 0 ? String(openCocs.length) : formatters.none,
    },
    {
      key: "paymentHold",
      value: paymentHold,
      valueTone:
        paymentHold !== formatters.none ? "negative" : undefined,
    },
    {
      key: "fundRecovery",
      value: fundRecovery,
      valueTone:
        openFundRecoveryCase(record.fundRecovery, record.profile.eid) != null
          ? "warning"
          : undefined,
    },
  ];
}

export { DEFAULT_FORMATTERS as INDIVIDUAL_EXECUTIVE_SUMMARY_DEFAULT_FORMATTERS };