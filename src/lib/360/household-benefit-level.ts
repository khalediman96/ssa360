import type { BenefitBreakdown, Household360Record } from "@/types/360.types";

/** Map household financials + eligibility to benefit block (Tab 3). */
export function householdBenefitHouseholdLevel(
  hh: Household360Record,
): BenefitBreakdown["householdLevel"] {
  const paymentStatus: BenefitBreakdown["householdLevel"]["paymentStatus"] =
    hh.currentStatus === "Suspended"
      ? "Suspended"
      : hh.currentStatus === "Closed"
        ? "Pending"
        : "Paid";

  return {
    totalBenefitAmount: hh.financials.totalBenefitAmount,
    supportLine: hh.eligibility.supportLine,
    totalHouseholdIncome: hh.financials.totalHouseholdIncome,
    totalDeductions: hh.financials.totalDeductions,
    netPayableBenefit: hh.financials.netPayableBenefit,
    effectiveFrom: hh.benefitStartDate,
    effectiveTo: hh.payoutEffectiveTo ?? "31/01/2027",
    paymentStatus,
  };
}