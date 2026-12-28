import type { IncomeSourceItem } from "@/types/360.types";

export function incomeAmountTriplet(item: IncomeSourceItem) {
  const verified =
    item.verifiedMonthly ??
    (item.verificationType === "Verified" ? item.monthlyAmount : 0);
  const declared =
    item.declaredMonthly ??
    (item.verificationType === "Declared" ? item.monthlyAmount : verified);
  const eligibilityUsed =
    item.eligibilityUsedMonthly ??
    (item.usedInLatestEligibility ? item.monthlyAmount : 0);
  return { declared, verified, eligibilityUsed };
}