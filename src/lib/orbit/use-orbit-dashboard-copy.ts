"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { householdSurnameFromFullName } from "@/lib/orbit/subject-strip";

/** Shared orbit module copy for 360° dashboard and create-report summary. */
export function useOrbitDashboardCopy() {
  const tOrbit = useTranslations("orbit");
  const tPrograms = useTranslations("programs");
  const tMembers = useTranslations("detail.membersTable");

  return useMemo(
    () => ({
      membership: tOrbit("nodes.membership"),
      totalMembers: tOrbit("nodes.totalMembers"),
      benefitAmount: tOrbit("nodes.benefitAmount"),
      householdIncome: tOrbit("nodes.householdIncome"),
      wealth: tOrbit("nodes.wealth"),
      paymentHold: tOrbit("nodes.paymentHold"),
      payments: tOrbit("nodes.payments"),
      eligibility: tOrbit("nodes.eligibility"),
      compliance: tOrbit("nodes.compliance"),
      complianceAndDeductions: tOrbit("nodes.complianceAndDeductions"),
      coc: tOrbit("nodes.coc"),
      openCoc: tOrbit("nodes.openCoc"),
      empowerment: tOrbit("nodes.empowerment"),
      recovery: tOrbit("nodes.recovery"),
      fundRecovery: tOrbit("nodes.fundRecovery"),
      timeline: tOrbit("nodes.timeline"),
      openDetails: tOrbit("viewDetails"),
      viewTab: tOrbit("viewFullSection"),
      openCocAction: tOrbit("actions.openCoc"),
      openFinancials: tOrbit("actions.openFinancials"),
      openCases: tOrbit("actions.openCases"),
      openEmpowerment: tOrbit("actions.openEmpowerment"),
      openTimeline: tOrbit("actions.openTimeline"),
      openHousehold: tOrbit("actions.openApps"),
      memberCount: (n: number) => tOrbit("memberCount", { count: n }),
      membersEligibleSubtext: (eligible: number, ineligible: number) =>
        tOrbit("cardSubtext.membersEligible", { eligible, ineligible }),
      supportLineSubtext: (amount: string) =>
        tOrbit("cardSubtext.supportLine", { amount }),
      previousBenefitSubtext: (amount: string) =>
        tOrbit("cardSubtext.previousBenefit", { amount }),
      householdIncomeSubtext: (amount: string, earners: number) =>
        tOrbit("cardSubtext.householdIncome", {
          amount,
          earners,
          earningLabel: tOrbit("cardSubtext.earningMember", { count: earners }),
        }),
      wealthSubtext: (assets: number, belowThreshold: boolean) =>
        belowThreshold
          ? tOrbit("cardSubtext.wealthBelow", { count: assets })
          : tOrbit("cardSubtext.wealthAbove", { count: assets }),
      empowermentActivatableSubtext: (n: number) =>
        tOrbit("cardSubtext.missingMawaheb", { count: n }),
      complianceDeductionsSubtext: (monthly: string) =>
        tOrbit("cardSubtext.deductionsPerMonth", { amount: monthly }),
      cocOpenSubtext: (detail: string) =>
        tOrbit("cardSubtext.cocDetail", { detail }),
      paymentHoldSubtext: (since: string) =>
        tOrbit("cardSubtext.paymentHoldSince", { since }),
      fundRecoverySubtext: (active: number, completed: number) =>
        tOrbit("cardSubtext.fundRecoveryFiles", { active, completed }),
      paymentClear: tOrbit("cardSubtext.paymentClear"),
      belowThreshold: tOrbit("cardSubtext.belowThreshold"),
      onHold: tOrbit("cardSubtext.onHold"),
      noOpenCoc: tOrbit("noOpenCoc"),
      stable: tOrbit("stable"),
      visits: tOrbit("nodes.visits"),
      visitNone: tOrbit("visitNone"),
      visitUpcoming: tOrbit("visitUpcoming"),
      visitCompleted: tOrbit("visitCompleted"),
      visitTotal: (n: number) => tOrbit("visitTotal", { count: n }),
      earningMember: (n: number) =>
        tOrbit("cardSubtext.earningMember", { count: n }),
      missingMawaheb: (n: number) =>
        tOrbit("cardSubtext.missingMawaheb", { count: n }),
      householdDisplayName: (localizedHohName: string) =>
        tOrbit("householdSurnameLabel", {
          surname: householdSurnameFromFullName(localizedHohName),
        }),
      managementAttention: tOrbit("nodes.managementAttention"),
      individualIncome: tOrbit("nodes.individualIncome"),
      sspMembership: tOrbit("nodes.sspMembership"),
      viewApplication: tOrbit("viewFullSection"),
      activatable: tMembers("activatable"),
      nonActivatable: tMembers("nonActivatable"),
      deductions: tOrbit("nodes.deductions"),
      eligibilityCard: tOrbit("nodes.eligibilityCard"),
      eligibilityAssessed: (date: string) =>
        tOrbit("cardSubtext.eligibilityAssessed", { date }),
      householdBenefitMonthly: tOrbit("cardSubtext.householdBenefitMonthly"),
      incomeVerifiedNafis: tOrbit("cardSubtext.incomeVerifiedNafis"),
      openComplianceCase: (count: number) =>
        tOrbit("cardSubtext.openComplianceCase", { count }),
      actionRequired: tOrbit("cardSubtext.actionRequired"),
      cocUnderReviewSince: (date: string) =>
        tOrbit("cardSubtext.cocUnderReviewSince", { date }),
      mawahebNotRegistered: tOrbit("cardSubtext.mawahebNotRegistered"),
      fundRecoveryLeft: (amount: string) =>
        tOrbit("cardSubtext.fundRecoveryLeft", { amount }),
      fundRecoveryPercent: (percent: number) =>
        tOrbit("cardSubtext.fundRecoveryPercent", { percent }),
      deductionComponent: (label: string, amount: string) =>
        tOrbit("cardSubtext.deductionComponent", { label, amount }),
      nafisProgram: tPrograms("nafis"),
      mawahebProgram: tPrograms("mawaheb"),
    }),
    [tMembers, tOrbit, tPrograms],
  );
}