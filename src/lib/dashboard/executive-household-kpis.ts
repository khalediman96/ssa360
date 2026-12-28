import type { Household360Record } from "@/types/360.types";
import { formatAed } from "@/lib/utils/formatters";
import { localizeProgramName } from "@/lib/360/empowerment-display";
import { pickLocalized } from "@/lib/utils/localized";
import { eligibilityStatusLabel } from "@/lib/360/eligibility-display";

export type ExecutiveKpiItem = {
  label: string;
  value: string;
  hint?: string;
  status: "active" | "eligible" | "amber" | "critical" | "stale";
};

function memberEligibility(members: Household360Record["members"]) {
  let eligible = 0;
  let ineligible = 0;
  for (const m of members) {
    if (m.status !== "Active") {
      ineligible += 1;
      continue;
    }
    if (m.complianceFlag === "Active Case") ineligible += 1;
    else eligible += 1;
  }
  return { eligible, ineligible };
}

function previousBenefit(coc: Household360Record["householdCocHistory"]) {
  for (const row of coc) {
    if (row.benefitBefore != null) return row.benefitBefore;
  }
  return undefined;
}

function paymentHold(timeline: Household360Record["fullTimeline"], locale: string) {
  for (const event of timeline) {
    const title = pickLocalized(event.eventTitle, locale).toLowerCase();
    if (/hold|حجز/.test(title) && !/released|رفع/.test(title)) {
      return event.date;
    }
  }
  return undefined;
}

export function buildHouseholdExecutiveKpis(
  record: Household360Record,
  locale: string,
): ExecutiveKpiItem[] {
  const { eligible, ineligible } = memberEligibility(record.members);
  const earners = record.members.filter(
    (m) => m.status === "Active" && m.monthlyIncome > 0,
  ).length;
  const wealth = record.householdWealth;
  const assets = wealth
    ? wealth.totalProperties +
      wealth.totalVehicles +
      wealth.totalBusinessLicenses
    : 0;
  const openCoc = record.householdCocHistory.filter(
    (c) => c.currentStatus === "Open",
  );
  const complianceCount =
    (record.complianceCases?.length ?? 0) + record.rejectCases.length;
  const monthlyDed = (record.deductions ?? [])
    .filter((d) => d.isActive)
    .reduce((s, d) => s + d.monthlyDeduction, 0);
  const activatable = record.members.filter(
    (m) => m.empowermentStatus === "Activatable",
  ).length;
  const activeRecovery = (record.deductions ?? []).filter((d) => d.isActive);
  const completedRecovery = (record.deductions ?? []).filter((d) => !d.isActive);
  const prev = previousBenefit(record.householdCocHistory);
  const holdSince = paymentHold(record.fullTimeline, locale);

  return [
    {
      label: locale === "ar" ? "إجمالي الأفراد" : "Total Members",
      value: String(record.members.length),
      hint:
        locale === "ar"
          ? `${eligible} مؤهل · ${ineligible} غير مؤهل`
          : `${eligible} eligible · ${ineligible} not eligible`,
      status: ineligible > 0 ? "amber" : "active",
    },
    {
      label: locale === "ar" ? "الأهلية" : "Eligibility",
      value: eligibilityStatusLabel(record.eligibility.status, locale),
      hint:
        locale === "ar"
          ? `خط الدعم ${formatAed(record.eligibility.eligibilityThreshold)}`
          : `Support line ${formatAed(record.eligibility.eligibilityThreshold)}`,
      status: "eligible",
    },
    {
      label: locale === "ar" ? "قيمة الدعم" : "Benefit Amount",
      value: formatAed(record.financials.totalBenefitAmount),
      hint: prev
        ? locale === "ar"
          ? `السابق ${formatAed(prev)}`
          : `Previous ${formatAed(prev)}`
        : undefined,
      status: "active",
    },
    {
      label: locale === "ar" ? "دخل الأسرة" : "Household Income",
      value: formatAed(record.financials.totalHouseholdIncome),
      hint:
        locale === "ar"
          ? `${earners} فرد يتقاضى دخلاً`
          : `${earners} earning member${earners === 1 ? "" : "s"}`,
      status: "amber",
    },
    {
      label: locale === "ar" ? "الثروة" : "Wealth",
      value: wealth ? `${assets} assets` : "—",
      hint: wealth
        ? wealth.thresholdExceeded
          ? locale === "ar"
            ? "فوق الحد"
            : "Above threshold"
          : locale === "ar"
            ? "دون الحد"
            : "Below threshold"
        : undefined,
      status: wealth?.thresholdExceeded ? "critical" : "eligible",
    },
    {
      label: locale === "ar" ? "التمكين" : "Activation",
      value:
        activatable > 0
          ? `${activatable} activatable`
          : locale === "ar"
            ? "لا يوجد"
            : "None",
      hint:
        activatable > 0
          ? locale === "ar"
            ? `واحد غير مسجل في ${localizeProgramName("Mawaheb", locale)}`
            : `1 missing ${localizeProgramName("Mawaheb", locale)}`
          : undefined,
      status: activatable > 0 ? "amber" : "active",
    },
    {
      label: locale === "ar" ? "الامتثال والخصومات" : "Compliance & Deductions",
      value:
        complianceCount > 0 && monthlyDed > 0
          ? `${complianceCount} case · ${formatAed(monthlyDed)}`
          : complianceCount > 0
            ? `${complianceCount} case(s)`
            : locale === "ar"
              ? "سليم"
              : "Clear",
      hint:
        monthlyDed > 0
          ? locale === "ar"
            ? "خصومات / شهر"
            : "Deductions / month"
          : undefined,
      status: complianceCount > 0 ? "critical" : "active",
    },
    {
      label:
        locale === "ar"
          ? "تغيير الظروف المعيشية مفتوح"
          : "Open COC",
      value: openCoc.length > 0 ? String(openCoc.length) : "0",
      hint:
        openCoc[0]
          ? pickLocalized(openCoc[0].cocType, locale)
          : undefined,
      status: openCoc.length > 0 ? "amber" : "active",
    },
    {
      label: locale === "ar" ? "حجز الدفعة" : "Payment Hold",
      value: holdSince
        ? locale === "ar"
          ? "محجوزة"
          : "On hold"
        : locale === "ar"
          ? "سليم"
          : "Clear",
      hint: holdSince
        ? locale === "ar"
          ? `منذ ${holdSince}`
          : `Since ${holdSince}`
        : undefined,
      status: holdSince ? "critical" : "active",
    },
    {
      label: locale === "ar" ? "استرداد الأموال" : "Fund Recovery",
      value:
        activeRecovery.length > 0
          ? `${formatAed(
              activeRecovery.reduce((s, d) => s + d.remainingAmount, 0),
            )} left`
          : locale === "ar"
            ? "لا يوجد"
            : "None",
      hint: `${activeRecovery.length} active · ${completedRecovery.length} completed`,
      status: activeRecovery.length > 0 ? "amber" : "active",
    },
  ];
}