import type {
  Household360Record,
  Individual360Record,
} from "@/types/360.types";
import {
  empowermentActivatableStatusLabel,
  programRegistrationStatusLabel,
} from "@/lib/360/empowerment-display";
import { pickLocalized } from "@/lib/utils/localized";
import { eligibilityStatusLabel } from "@/lib/360/eligibility-display";
import { formatAed } from "@/lib/utils/formatters";
import { filterOpenComplianceCases } from "@/lib/compliance/compliance-case-status-display";
import {
  EXECUTIVE_KPI_RING_ORDER,
  INDIVIDUAL_EXECUTIVE_KPI_RING_ORDER,
  ORBIT_MODULE_DEDUCTIONS,
  type OrbitModel,
  type OrbitSection,
  type OrbitTone,
} from "./orbit-types";
import {
  buildVisitDetailRows,
  collectVisitEvents,
  visitOrbitHeadline,
} from "./orbit-visits";
import type { HouseholdMemberRow } from "@/types/360.types";
import { memberAvatarSrcFromProfile } from "@/lib/orbit/member-avatar";
import { TOTAL_MEMBERS_ILLUSTRATION_SRC } from "@/lib/orbit/orbit-section-illustrations";

type OrbitCopy = {
  membership: string;
  totalMembers: string;
  benefitAmount: string;
  householdIncome: string;
  wealth: string;
  paymentHold: string;
  payments: string;
  eligibility: string;
  compliance: string;
  complianceAndDeductions: string;
  coc: string;
  empowerment: string;
  recovery: string;
  fundRecovery: string;
  timeline: string;
  openDetails: string;
  viewTab: string;
  openCoc: string;
  openCocAction: string;
  openFinancials: string;
  openCases: string;
  openEmpowerment: string;
  openTimeline: string;
  openHousehold: string;
  memberCount: (n: number) => string;
  membersEligibleSubtext: (eligible: number, ineligible: number) => string;
  supportLineSubtext: (amount: string) => string;
  previousBenefitSubtext: (amount: string) => string;
  householdIncomeSubtext: (amount: string, earners: number) => string;
  wealthSubtext: (assets: number, belowThreshold: boolean) => string;
  empowermentActivatableSubtext: (missingMawaheb: number) => string;
  complianceDeductionsSubtext: (monthly: string) => string;
  cocOpenSubtext: (detail: string) => string;
  paymentHoldSubtext: (since: string) => string;
  fundRecoverySubtext: (active: number, completed: number) => string;
  paymentClear: string;
  belowThreshold: string;
  onHold: string;
  noOpenCoc: string;
  stable: string;
  visits: string;
  visitNone: string;
  visitUpcoming: string;
  visitCompleted: string;
  visitTotal: (n: number) => string;
  earningMember: (n: number) => string;
  missingMawaheb: (n: number) => string;
  householdDisplayName: (localizedHohName: string) => string;
  managementAttention: string;
  individualIncome: string;
  sspMembership: string;
  viewApplication: string;
  activatable: string;
  nonActivatable: string;
  deductions: string;
  eligibilityCard: string;
  eligibilityAssessed: (date: string) => string;
  householdBenefitMonthly: string;
  incomeVerifiedNafis: string;
  openComplianceCase: (count: number) => string;
  actionRequired: string;
  cocUnderReviewSince: (date: string) => string;
  mawahebNotRegistered: string;
  fundRecoveryLeft: (amount: string) => string;
  fundRecoveryPercent: (percent: number) => string;
  deductionComponent: (label: string, amount: string) => string;
  nafisProgram: string;
  mawahebProgram: string;
};

function householdMemberRowValue(
  member: HouseholdMemberRow,
  locale: string,
): string {
  const relationship = pickLocalized(member.relationshipToHoh, locale);
  if (member.status !== "Active") {
    return `${relationship} · ${member.status}`;
  }
  if (member.complianceFlag === "Active Case") {
    return `${relationship} · ${locale === "ar" ? "غير مؤهل مؤقتاً" : "Not Eligible (case)"}`;
  }
  return `${relationship} · ${locale === "ar" ? "مؤهل" : "Eligible"}`;
}

function toneFromAlerts(
  count: number,
  compliance?: boolean,
): OrbitTone {
  if (compliance) return "action";
  if (count > 0) return "attention";
  return "stable";
}

function countMemberEligibility(members: HouseholdMemberRow[]) {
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

function earningMemberCount(members: HouseholdMemberRow[]) {
  return members.filter((m) => m.status === "Active" && m.monthlyIncome > 0)
    .length;
}

function monthlyDeductionsTotal(
  deductions: Household360Record["deductions"],
): number {
  return (deductions ?? [])
    .filter((d) => d.isActive)
    .reduce((sum, d) => sum + d.monthlyDeduction, 0);
}

function previousBenefitFromCoc(
  cocHistory: Household360Record["householdCocHistory"],
): number | undefined {
  for (const coc of cocHistory) {
    if (coc.benefitBefore != null && coc.benefitAfter != null) {
      return coc.benefitBefore;
    }
  }
  return undefined;
}

function paymentHoldFromTimeline(
  timeline: Household360Record["fullTimeline"],
  locale: string,
): { since: string; reference: string } | null {
  for (const event of timeline) {
    const title = pickLocalized(event.eventTitle, locale).toLowerCase();
    if (!/hold|حجز|معلق/.test(title)) continue;
    if (/released|إلغاء|رفع/.test(title)) continue;
    const ref = event.id ?? "—";
    return { since: event.date, reference: ref };
  }
  return null;
}

function assetCount(
  wealth: NonNullable<Household360Record["householdWealth"]>,
): number {
  return (
    wealth.totalProperties +
    wealth.totalVehicles +
    wealth.totalBusinessLicenses
  );
}

function individualWealthAssetCount(
  wealth: Individual360Record["wealth"],
): number {
  if (!wealth) return 0;
  return (
    wealth.totalProperties.count +
    wealth.totalVehicles.count +
    wealth.totalBusinessLicenses.count
  );
}

function individualRecoverySnapshot(record: Individual360Record) {
  const fundCase = record.fundRecovery?.find((c) => c.remainingAmount > 0);
  if (fundCase) {
    return {
      remaining: fundCase.remainingAmount,
      original: fundCase.originalAmount,
      recovered: fundCase.recoveredAmount,
    };
  }
  const activeRecovery = (record.deductions ?? []).filter(
    (d) => d.isActive && d.remainingAmount > 0,
  );
  if (activeRecovery.length === 0) return null;
  const remaining = activeRecovery.reduce((s, d) => s + d.remainingAmount, 0);
  const original = activeRecovery.reduce((s, d) => s + d.originalAmount, 0);
  return {
    remaining,
    original,
    recovered: Math.max(0, original - remaining),
  };
}

function deductionsKpiSubtext(
  deductions: Individual360Record["deductions"],
  locale: string,
  formatComponent: (label: string, amount: string) => string,
): string | undefined {
  const active = (deductions ?? []).filter((d) => d.isActive);
  if (active.length === 0) return undefined;
  const sep = locale === "ar" ? " + " : " + ";
  return active
    .slice(0, 2)
    .map((d) => {
      const type = pickLocalized(d.deductionType, locale);
      const short =
        type.length > 24 ? `${type.slice(0, 22)}…` : type.split(" ")[0] ?? type;
      return formatComponent(short, formatAed(d.monthlyDeduction));
    })
    .join(sep);
}

function visitSection(
  visits: ReturnType<typeof collectVisitEvents>,
  locale: string,
  copy: OrbitCopy,
  relatedTab: OrbitSection["relatedTab"] = "visits",
  relatedSubTab = "overview",
): OrbitSection {
  const hasUpcoming = visits.some((v) =>
    /upcoming|scheduled|مجدولة|قادمة/i.test(v.eventTitle.en),
  );
  const visitRows = buildVisitDetailRows(visits, locale);
  const firstVisitRow = visitRows[0];
  return {
    id: 6,
    title: copy.visits,
    headline:
      visits.length > 1
        ? copy.visitTotal(visits.length)
        : visitOrbitHeadline(visits, locale, {
            none: copy.visitNone,
            upcoming: copy.visitUpcoming,
            completed: copy.visitCompleted,
            total: copy.visitTotal,
          }),
    tone: hasUpcoming ? "attention" : visits.length > 0 ? "stable" : "stable",
    subtext: firstVisitRow
      ? `${firstVisitRow.label} ${firstVisitRow.value}`
      : undefined,
    rows: visitRows,
    relatedTab,
    relatedSubTab,
    detailSection: "casesCompliance",
    actionLabel: copy.viewTab,
  };
}

export function buildIndividualOrbit(
  record: Individual360Record,
  locale: string,
  copy: OrbitCopy,
): OrbitModel {
  const activeApp = record.applications.find((a) => a.isCurrentActive);
  const openCoc = record.cocHistory.filter((c) => c.currentStatus === "Open");
  const netBenefit = record.benefits.householdLevel.netPayableBenefit;
  const deductionTotal = record.benefits.householdLevel.totalDeductions;
  const activeDeductions = record.deductions?.filter((d) => d.isActive) ?? [];
  const paymentHold =
    paymentHoldFromTimeline(record.timeline, locale) ??
    (record.benefits.householdLevel.paymentStatus === "Suspended"
      ? {
          since: record.benefits.householdLevel.effectiveFrom ?? "—",
          reference: "—",
        }
      : null);
  const incomeSources = record.income.sources?.length ?? 0;
  const memberNetBenefit =
    record.benefits.individualLevel?.netBenefit ?? netBenefit;
  const memberRole =
    activeApp?.individualRole === "Head of Household"
      ? locale === "ar"
        ? "رب الأسرة"
        : "Head of household"
      : activeApp?.individualRole === "Family Member"
        ? locale === "ar"
          ? "فرد الأسرة"
          : "Family member"
        : "—";
  const fundRecoveryCases = record.fundRecovery ?? [];
  const activeFundRecovery = fundRecoveryCases.filter(
    (f) => f.remainingAmount > 0,
  );
  const openReject = record.rejectCases.filter(
    (r) => r.currentStatus === "Active",
  );
  const activeComplianceCases = filterOpenComplianceCases(
    record.complianceCases,
  );
  const openComplianceCount =
    activeComplianceCases.length + openReject.length;
  const monthlyDed = monthlyDeductionsTotal(record.deductions);
  const recoverySnap = individualRecoverySnapshot(record);
  const wealthAssetCount = individualWealthAssetCount(record.wealth);

  const sections: OrbitSection[] = [
    {
      id: 12,
      title: copy.managementAttention,
      headline: String(record.alerts.length),
      subtext:
        record.alerts[0] != null
          ? pickLocalized(record.alerts[0].title, locale)
          : copy.stable,
      tone: toneFromAlerts(record.alerts.length),
      rows: record.alerts.slice(0, 4).map((a) => ({
        label: pickLocalized(a.title, locale),
        value: a.severity,
      })),
      relatedTab: "overview",
      relatedSubTab: "managementAttention",
      detailSection: "overview",
      actionLabel: copy.viewTab,
    },
    {
      id: 0,
      title: copy.sspMembership,
      headline: activeApp?.applicationNumber ?? record.profile.eid,
      subtext: activeApp
        ? `${memberRole} · ${pickLocalized(activeApp.relationshipToHoh, locale)}`
        : record.profile.eid,
      tone: "stable",
      rows: [
        {
          label: locale === "ar" ? "الهوية" : "EID",
          value: record.profile.eid,
        },
        {
          label: locale === "ar" ? "الدور" : "Role on application",
          value: memberRole,
        },
        {
          label: locale === "ar" ? "صلة القرابة" : "Relationship",
          value: activeApp
            ? pickLocalized(activeApp.relationshipToHoh, locale)
            : "—",
        },
        {
          label: locale === "ar" ? "حالة الطلب" : "Application status",
          value: activeApp
            ? `${activeApp.applicationStatus} · ${activeApp.benefitStatus}`
            : "—",
        },
      ],
      relatedTab: "appHousehold",
      relatedSubTab: "membership",
      detailSection: "appHousehold",
      actionLabel: copy.viewApplication,
    },
    {
      id: 1,
      title: copy.benefitAmount,
      headline: formatAed(netBenefit),
      subtext:
        record.benefits.householdLevel.paymentStatus === "Suspended"
          ? copy.onHold
          : copy.householdBenefitMonthly,
      tone: deductionTotal > 0 ? "attention" : "stable",
      rows: [
        {
          label: locale === "ar" ? "صافي الفرد" : "Member net benefit",
          value: formatAed(memberNetBenefit),
        },
        {
          label: locale === "ar" ? "إجمالي الدعم" : "Total benefit",
          value: formatAed(record.benefits.householdLevel.totalBenefitAmount),
        },
        {
          label: locale === "ar" ? "الاستقطاعات" : "Deductions",
          value: formatAed(deductionTotal),
        },
        {
          label: locale === "ar" ? "حالة الدفع" : "Payment status",
          value: record.benefits.householdLevel.paymentStatus,
        },
      ],
      relatedTab: "financials",
      relatedSubTab: "cashflow",
      detailSection: "financials",
      actionLabel: copy.openFinancials,
    },
    {
      id: 2,
      title: copy.eligibilityCard,
      headline: eligibilityStatusLabel(record.eligibility.status, locale),
      subtext: copy.eligibilityAssessed(record.eligibility.assessmentDate),
      tone: record.eligibility.status === "Eligible" ? "stable" : "attention",
      rows: [
        {
          label: locale === "ar" ? "النتيجة" : "Outcome",
          value: pickLocalized(record.eligibility.outcome, locale),
        },
        {
          label: locale === "ar" ? "الدخل الشهري" : "Monthly income",
          value: formatAed(record.income.totalMonthlyIncome),
        },
        {
          label: locale === "ar" ? "خط الدعم" : "Support line",
          value: pickLocalized(record.eligibility.supportLine, locale),
        },
        {
          label: locale === "ar" ? "تاريخ التقييم" : "Assessment date",
          value: record.eligibility.assessmentDate,
        },
      ],
      relatedTab: "financials",
      relatedSubTab: "cashflow",
      detailSection: "financials",
      actionLabel: copy.openFinancials,
    },
    {
      id: 3,
      title: copy.compliance,
      headline:
        openComplianceCount > 0
          ? copy.openComplianceCase(openComplianceCount)
          : copy.stable,
      subtext:
        openComplianceCount > 0 ? copy.actionRequired : undefined,
      tone: toneFromAlerts(record.alerts.length, openComplianceCount > 0),
      rows: (() => {
        const caseRows = [
          ...activeComplianceCases.slice(0, 3).map((c) => ({
            label: c.caseNumber,
            value: pickLocalized(c.caseType, locale),
          })),
          ...openReject.slice(0, 2).map((r) => ({
            label: r.caseNumber,
            value: locale === "ar" ? "رفض (RJ)" : "Reject (RJ)",
          })),
        ].slice(0, 4);
        if (caseRows.length === 0) {
          return [
            {
              label: locale === "ar" ? "الحالة" : "Status",
              value: copy.stable,
            },
          ];
        }
        return caseRows;
      })(),
      relatedTab: "casesCompliance",
      relatedSubTab: "cases",
      detailSection: "casesCompliance",
      actionLabel: copy.openCases,
    },
    {
      id: 4,
      title: copy.openCoc,
      headline: openCoc.length > 0 ? String(openCoc.length) : "0",
      subtext:
        openCoc.length > 0
          ? copy.cocUnderReviewSince(openCoc[0].submittedDate)
          : undefined,
      tone: openCoc.length > 0 ? "attention" : "stable",
      rows: (openCoc[0]
        ? [
            {
              label: locale === "ar" ? "النوع" : "Type",
              value: pickLocalized(openCoc[0].cocType, locale),
            },
            {
              label: locale === "ar" ? "الحالة" : "Status",
              value: openCoc[0].currentStatus,
            },
            {
              label: locale === "ar" ? "التقديم" : "Submitted",
              value: openCoc[0].submittedDate,
            },
          ]
        : record.cocHistory.slice(0, 3).map((c) => ({
            label: c.cocNumber,
            value: c.currentStatus,
          }))) as { label: string; value: string }[],
      relatedTab: "appHousehold",
      relatedSubTab: "coc",
      detailSection: "appHousehold",
      actionLabel: copy.openCocAction,
    },
    {
      id: 5,
      title: copy.empowerment,
      headline: empowermentActivatableStatusLabel(
        record.empowerment.activatableStatus,
        locale,
      ),
      subtext: !record.empowerment.mawaheb.registered
        ? copy.mawahebNotRegistered
        : pickLocalized(record.empowerment.currentEmpowermentStatus, locale),
      tone:
        record.empowerment.activatableStatus === "Activatable"
          ? "attention"
          : "stable",
      rows: [
        {
          label: locale === "ar" ? "PEP" : "PEP",
          value: record.empowerment.pep.status,
        },
        {
          label: copy.nafisProgram,
          value: programRegistrationStatusLabel(
            record.empowerment.nafis.registered,
            locale,
          ),
        },
        {
          label: copy.mawahebProgram,
          value: programRegistrationStatusLabel(
            record.empowerment.mawaheb.registered,
            locale,
          ),
        },
        {
          label: locale === "ar" ? "فرص العمل" : "Job opportunities",
          value: `${record.empowerment.offersSummary.accepted}/${record.empowerment.offersSummary.assigned} ${locale === "ar" ? "مقبولة" : "accepted"}`,
        },
      ],
      relatedTab: "empowerment",
      relatedSubTab: "overview",
      detailSection: "empowerment",
      actionLabel: copy.openEmpowerment,
    },
    {
      id: 7,
      title: copy.fundRecovery,
      headline: recoverySnap
        ? copy.fundRecoveryLeft(formatAed(recoverySnap.remaining))
        : copy.stable,
      subtext:
        recoverySnap != null && recoverySnap.original > 0
          ? copy.fundRecoveryPercent(
              Math.round((recoverySnap.recovered / recoverySnap.original) * 100),
            )
          : undefined,
      tone: recoverySnap ? "attention" : "stable",
      rows: (
        activeFundRecovery.length > 0
          ? activeFundRecovery.slice(0, 4).map((f) => ({
              label: f.caseNumber,
              value: formatAed(f.remainingAmount),
            }))
          : activeDeductions
              .filter((d) => d.remainingAmount > 0)
              .slice(0, 4)
              .map((d) => ({
                label: pickLocalized(d.deductionType, locale),
                value: formatAed(d.remainingAmount),
              }))
      ).concat(
        !recoverySnap
          ? [
              {
                label: locale === "ar" ? "الحالة" : "Status",
                value: copy.stable,
              },
            ]
          : [],
      ),
      relatedTab: "casesCompliance",
      relatedSubTab: "holds",
      detailSection: "casesCompliance",
      actionLabel: copy.openCases,
    },
    {
      id: 8,
      title: copy.timeline,
      headline: String(record.timeline.length),
      subtext:
        record.timeline[0] != null
          ? `${record.timeline[0].date} · ${pickLocalized(record.timeline[0].eventTitle, locale)}`
          : undefined,
      tone: "stable",
      rows: record.timeline.slice(0, 5).map((e) => ({
        label: e.date,
        value: pickLocalized(e.eventTitle, locale),
      })),
      relatedTab: "timeline",
      detailSection: "timeline",
      actionLabel: copy.openTimeline,
    },
    record.wealth
      ? {
          id: 9,
          title: copy.wealth,
          headline: `${wealthAssetCount} ${
            locale === "ar" ? "أصول" : "assets"
          }`,
          subtext: record.wealth.thresholdExceeded
            ? locale === "ar"
              ? "فوق الحد"
              : "Above threshold"
            : copy.belowThreshold,
          tone: record.wealth.thresholdExceeded ? "attention" : "stable",
          rows: [
            {
              label: locale === "ar" ? "إجمالي الثروة" : "Total wealth",
              value: formatAed(record.wealth.totalWealthValue),
            },
            {
              label: locale === "ar" ? "حالة التقييم" : "Assessment",
              value: pickLocalized(record.wealth.assessmentStatus, locale),
            },
          ],
          relatedTab: "financials",
          relatedSubTab: "wealth",
          detailSection: "financials",
          actionLabel: copy.openFinancials,
        }
      : {
          id: 9,
          title: copy.wealth,
          headline: "—",
          subtext:
            locale === "ar"
              ? "التفاصيل في تبويب المالية"
              : "Details in Financials tab",
          tone: "stable",
          rows: [
            {
              label: locale === "ar" ? "الوصول" : "Access",
              value: copy.openFinancials,
            },
          ],
          relatedTab: "financials",
          relatedSubTab: "wealth",
          detailSection: "financials",
          actionLabel: copy.openFinancials,
        },
    {
      id: 10,
      title: copy.paymentHold,
      headline: paymentHold ? copy.onHold : copy.paymentClear,
      subtext: paymentHold
        ? copy.paymentHoldSubtext(paymentHold.since)
        : undefined,
      tone: (paymentHold ? "action" : "stable") as OrbitTone,
      rows: paymentHold
        ? [
            {
              label: locale === "ar" ? "الحالة" : "Status",
              value: copy.onHold,
            },
            {
              label: locale === "ar" ? "منذ" : "Since",
              value: paymentHold.since,
            },
            {
              label: locale === "ar" ? "المرجع" : "Reference",
              value: paymentHold.reference,
            },
          ]
        : [
            {
              label: locale === "ar" ? "الحالة" : "Status",
              value: copy.paymentClear,
            },
          ],
      relatedTab: "financials",
      relatedSubTab: "holds",
      detailSection: "financials",
      actionLabel: copy.viewTab,
    },
    {
      id: 11,
      title: copy.individualIncome,
      headline: formatAed(record.income.totalMonthlyIncome),
      subtext:
        record.empowerment.nafis.registered ||
        record.income.sources.some((s) => s.verificationType === "Verified")
          ? copy.incomeVerifiedNafis
          : locale === "ar"
            ? "دخل مُصرّح به"
            : "Declared income",
      tone: (record.income.totalMonthlyIncome <= 0
        ? "attention"
        : "stable") as OrbitTone,
      rows: [
        {
          label: copy.individualIncome,
          value: formatAed(record.income.totalMonthlyIncome),
        },
        {
          label: locale === "ar" ? "مُستخدم للأهلية" : "Used for eligibility",
          value: formatAed(record.income.eligibilityUsedTotal),
        },
        {
          label: locale === "ar" ? "مصادر الدخل" : "Income sources",
          value: String(incomeSources),
        },
        ...record.income.sources.slice(0, 3).map((s) => ({
          label: pickLocalized(s.incomeType, locale),
          value: formatAed(s.monthlyAmount),
        })),
      ],
      relatedTab: "financials",
      relatedSubTab: "income",
      detailSection: "financials",
      actionLabel: copy.openFinancials,
    },
    {
      id: ORBIT_MODULE_DEDUCTIONS,
      title: copy.deductions,
      headline:
        monthlyDed > 0
          ? `${formatAed(monthlyDed)} / ${locale === "ar" ? "شهر" : "mo"}`
          : copy.stable,
      subtext: deductionsKpiSubtext(
        record.deductions,
        locale,
        copy.deductionComponent,
      ),
      tone: monthlyDed > 0 ? "attention" : "stable",
      rows:
        activeDeductions.length > 0
          ? activeDeductions.slice(0, 4).map((d) => ({
              label: pickLocalized(d.deductionType, locale),
              value: formatAed(d.monthlyDeduction),
            }))
          : [
              {
                label: locale === "ar" ? "الحالة" : "Status",
                value: copy.stable,
              },
            ],
      relatedTab: "financials",
      relatedSubTab: "deductions",
      detailSection: "financials",
      actionLabel: copy.openFinancials,
    },
  ];

  return {
    reference: record.profile.eid,
    centerTitle: pickLocalized(record.profile.fullName, locale),
    centerSubtitle: "",
    isIndividual: true,
    hubAvatarSrc: memberAvatarSrcFromProfile(record.profile),
    sections,
    ringOrder: INDIVIDUAL_EXECUTIVE_KPI_RING_ORDER,
  };
}

export function buildHouseholdOrbit(
  record: Household360Record,
  locale: string,
  copy: OrbitCopy,
): OrbitModel {
  const openCoc = record.householdCocHistory.filter(
    (c) => c.currentStatus === "Open",
  );
  const activeDeductions = record.deductions?.filter((d) => d.isActive) ?? [];
  const complianceCount =
    (record.complianceCases?.length ?? 0) + record.rejectCases.length;

  const { eligible, ineligible } = countMemberEligibility(record.members);
  const earners = earningMemberCount(record.members);
  const monthlyDed = monthlyDeductionsTotal(record.deductions);
  const previousBenefit = previousBenefitFromCoc(record.householdCocHistory);
  const paymentHold = paymentHoldFromTimeline(record.fullTimeline, locale);
  const activatableMemberCount = record.members.filter(
    (m) => m.empowermentStatus === "Activatable",
  ).length;
  const paymentRows = [
    {
      label: locale === "ar" ? "الدعم الشهري للأسرة" : "Household monthly benefit",
      value: formatAed(record.financials.totalBenefitAmount),
    },
    ...activeDeductions.map((d) => ({
      label: pickLocalized(d.deductionType, locale),
      value: formatAed(d.monthlyDeduction),
    })),
    {
      label: locale === "ar" ? "صافي الدفعة" : "Net payable",
      value: formatAed(record.financials.netPayableBenefit),
    },
    {
      label: locale === "ar" ? "تاريخ التقييم" : "Assessment date",
      value: record.eligibility.assessmentDate,
    },
  ];
  if (paymentHold) {
    paymentRows.push(
      {
        label: copy.paymentHold,
        value: copy.onHold,
      },
      {
        label: locale === "ar" ? "منذ" : "Since",
        value: paymentHold.since,
      },
      {
        label: locale === "ar" ? "المرجع" : "Reference",
        value: paymentHold.reference,
      },
    );
  }
  const wealth = record.householdWealth;
  const assetCountValue = wealth ? assetCount(wealth) : 0;
  const assetSummary = wealth
    ? copy.wealthSubtext(assetCountValue, !wealth.thresholdExceeded)
    : copy.stable;
  const openCompliance = record.complianceCases?.[0];
  const affectedMember = openCompliance
    ? record.members.find((m) => m.complianceFlag === "Active Case")
    : undefined;

  const sections: OrbitSection[] = [
    {
      id: 0,
      title: copy.totalMembers,
      headline: String(record.members.length),
      illustrationSrc: TOTAL_MEMBERS_ILLUSTRATION_SRC,
      subtext: copy.membersEligibleSubtext(eligible, ineligible),
      tone: ineligible > 0 ? "attention" : ("stable" as const),
      rows: record.members.map((m) => ({
        label: pickLocalized(m.name, locale),
        value: householdMemberRowValue(m, locale),
      })),
      relatedTab: "appHousehold",
      relatedSubTab: "members",
      actionLabel: copy.viewTab,
    },
    {
      id: 1,
      title: copy.benefitAmount,
      headline: formatAed(record.financials.totalBenefitAmount),
      subtext: previousBenefit
        ? copy.previousBenefitSubtext(formatAed(previousBenefit))
        : paymentHold
          ? copy.paymentHoldSubtext(paymentHold.since)
          : `${locale === "ar" ? "صافي" : "Net"} ${formatAed(record.financials.netPayableBenefit)}`,
      tone:
        record.financials.totalDeductions > 0 ? "attention" : "stable",
      rows: paymentRows,
      relatedTab: "payments",
      relatedSubTab: "history",
      actionLabel: copy.viewTab,
    },
    {
      id: 2,
      title: copy.eligibility,
      headline: eligibilityStatusLabel(record.eligibility.status, locale),
      subtext: copy.supportLineSubtext(
        formatAed(record.eligibility.eligibilityThreshold),
      ),
      tone:
        record.eligibility.status === "Eligible" ? "stable" : ("attention" as const),
      rows: [
        {
          label: locale === "ar" ? "حد الدعم" : "Support line threshold",
          value: formatAed(record.eligibility.eligibilityThreshold),
        },
        {
          label: copy.householdIncome,
          value: copy.householdIncomeSubtext(
            formatAed(record.financials.totalHouseholdIncome),
            earners,
          ),
        },
        {
          label: locale === "ar" ? "قيمة الدعم" : "Benefit amount",
          value: formatAed(record.financials.totalBenefitAmount),
        },
        {
          label: locale === "ar" ? "نتيجة التقييم" : "Assessment outcome",
          value: pickLocalized(record.eligibility.outcome, locale),
        },
        {
          label: copy.wealth,
          value: assetSummary,
        },
      ],
      relatedTab: "financials",
      relatedSubTab: "cashflow",
      actionLabel: copy.openFinancials,
    },
    {
      id: 3,
      title: copy.complianceAndDeductions,
      headline:
        complianceCount > 0 && monthlyDed > 0
          ? `${complianceCount} ${locale === "ar" ? "حالة" : "case"} · ${formatAed(monthlyDed)}`
          : complianceCount > 0
            ? `${complianceCount} ${locale === "ar" ? "حالة" : "case(s)"}`
            : copy.stable,
      subtext:
        monthlyDed > 0
          ? copy.complianceDeductionsSubtext(formatAed(monthlyDed))
          : undefined,
      tone: toneFromAlerts(record.alerts.length, complianceCount > 0),
      rows: openCompliance
        ? [
            {
              label: locale === "ar" ? "رقم الحالة" : "Case number",
              value: openCompliance.caseNumber,
            },
            {
              label: locale === "ar" ? "الفرد المعني" : "Affected member",
              value: affectedMember
                ? pickLocalized(affectedMember.name, locale)
                : "—",
            },
            {
              label: locale === "ar" ? "السبب" : "Reason",
              value: pickLocalized(openCompliance.violationType, locale),
            },
            {
              label: locale === "ar" ? "تاريخ الفتح" : "Opened",
              value: openCompliance.creationDate,
            },
            {
              label: locale === "ar" ? "الأثر" : "Impact",
              value:
                openCompliance.deductionApplied != null
                  ? formatAed(openCompliance.deductionApplied)
                  : formatAed(openCompliance.financialImpact),
            },
          ]
        : [{ label: "—", value: copy.stable }],
      relatedTab: "casesCompliance",
      relatedSubTab: "cases",
      actionLabel: copy.openCases,
    },
    {
      id: 4,
      title: copy.openCoc,
      headline: openCoc.length > 0 ? String(openCoc.length) : copy.noOpenCoc,
      subtext:
        openCoc.length > 0
          ? copy.cocOpenSubtext(
              `${pickLocalized(openCoc[0].cocType, locale)} · ${openCoc[0].currentStatus}`,
            )
          : undefined,
      tone: openCoc.length > 0 ? "attention" : "stable",
      rows: (() => {
        const coc = openCoc[0] ?? record.householdCocHistory[0];
        if (!coc) return [];
        const rows: { label: string; value: string }[] = [
          {
            label: locale === "ar" ? "رقم الطلب" : "CoC request",
            value: coc.cocNumber,
          },
          {
            label: locale === "ar" ? "الحالة" : "Status",
            value: coc.currentStatus,
          },
          {
            label: locale === "ar" ? "تاريخ الإنشاء" : "Created",
            value: coc.createdDate,
          },
        ];
        if (coc.benefitBefore != null) {
          rows.push({
            label: locale === "ar" ? "الدعم السابق" : "Benefit before",
            value: formatAed(coc.benefitBefore),
          });
        }
        if (coc.benefitAfter != null) {
          rows.push({
            label: locale === "ar" ? "الدعم بعد التغيير" : "Benefit after",
            value: formatAed(coc.benefitAfter),
          });
        }
        if (coc.benefitBefore != null && coc.benefitAfter != null) {
          rows.push({
            label: locale === "ar" ? "الفرق الشهري" : "Monthly difference",
            value: formatAed(coc.benefitAfter - coc.benefitBefore),
          });
        }
        return rows;
      })(),
      relatedTab: "appHousehold",
      relatedSubTab: "coc",
      actionLabel: copy.openCocAction,
    },
    {
      id: 5,
      title: copy.empowerment,
      headline:
        activatableMemberCount > 0
          ? `${activatableMemberCount} ${copy.activatable.toLowerCase()}`
          : locale === "ar"
            ? "لا يوجد"
            : "None",
      subtext:
        activatableMemberCount > 0
          ? copy.missingMawaheb(
              Math.min(
                activatableMemberCount,
                record.members.filter(
                  (m) => m.empowermentStatus === "Non-Activatable",
                ).length || 1,
              ),
            )
          : undefined,
      tone: activatableMemberCount > 0 ? "attention" : "stable",
      rows: [
        ...record.members
          .filter((m) => m.empowermentStatus === "Activatable")
          .map((m) => ({
            label: pickLocalized(m.name, locale),
            value: copy.activatable,
          })),
        {
          label: copy.nonActivatable,
          value: String(
            record.members.filter((m) => m.empowermentStatus === "Non-Activatable")
              .length,
          ),
        },
      ],
      relatedTab: "empowerment",
      relatedSubTab: "overview",
      actionLabel: copy.openEmpowerment,
    },
    visitSection(collectVisitEvents(record.fullTimeline), locale, copy),
    {
      id: 7,
      title: copy.fundRecovery,
      headline:
        activeDeductions.length > 0
          ? `${formatAed(
              activeDeductions.reduce((s, d) => s + d.remainingAmount, 0),
            )} ${locale === "ar" ? "متبقية" : "left"}`
          : copy.stable,
      subtext: copy.fundRecoverySubtext(
        activeDeductions.length,
        (record.deductions ?? []).filter((d) => !d.isActive).length,
      ),
      tone: activeDeductions.length > 0 ? "attention" : "stable",
      rows:
        activeDeductions.length > 0
          ? [
              {
                label: locale === "ar" ? "الملف النشط" : "Active recovery file",
                value: activeDeductions[0].relatedReference,
              },
              {
                label: locale === "ar" ? "إجمالي الاسترداد" : "Total recovery",
                value: formatAed(
                  activeDeductions.reduce((s, d) => s + d.originalAmount, 0),
                ),
              },
              {
                label: locale === "ar" ? "تم استرداده" : "Recovered to date",
                value: formatAed(
                  activeDeductions.reduce(
                    (s, d) => s + (d.originalAmount - d.remainingAmount),
                    0,
                  ),
                ),
              },
              {
                label: locale === "ar" ? "المتبقي" : "Remaining",
                value: formatAed(
                  activeDeductions.reduce((s, d) => s + d.remainingAmount, 0),
                ),
              },
              ...activeDeductions.slice(0, 2).map((d) => ({
                label: locale === "ar" ? "الخصم الشهري" : "Monthly deduction",
                value: formatAed(d.monthlyDeduction),
              })),
            ]
          : [{ label: "—", value: copy.stable }],
      relatedTab: "casesCompliance",
      relatedSubTab: "holds",
      actionLabel: copy.openCases,
    },
    {
      id: 8,
      title: copy.timeline,
      headline: String(record.fullTimeline.length),
      tone: "stable",
      rows: record.fullTimeline.slice(0, 5).map((e) => ({
        label: e.date,
        value: pickLocalized(e.eventTitle, locale),
      })),
      relatedTab: "timeline",
      relatedSubTab: "milestones",
      actionLabel: copy.openTimeline,
    },
    wealth
      ? {
          id: 9,
          title: copy.wealth,
          headline: `${assetCountValue} ${locale === "ar" ? "أصول" : "assets"}`,
          subtext: copy.wealthSubtext(
            assetCountValue,
            !wealth.thresholdExceeded,
          ),
          tone: (wealth.thresholdExceeded
            ? "attention"
            : "stable") as OrbitTone,
          rows: [
            {
              label: locale === "ar" ? "القيمة الإجمالية" : "Combined value",
              value: formatAed(wealth.totalCombinedWealth),
            },
            {
              label: locale === "ar" ? "ادخار" : "Savings",
              value: formatAed(wealth.totalSavings),
            },
            {
              label: locale === "ar" ? "أسهم/استثمارات" : "Stocks",
              value: formatAed(wealth.totalStocks),
            },
          ],
          relatedTab: "financials",
          relatedSubTab: "wealthMembers",
          actionLabel: copy.openFinancials,
        }
      : {
          id: 9,
          title: copy.wealth,
          headline: "—",
          subtext:
            locale === "ar"
              ? "التفاصيل في تبويب المالية"
              : "Details in Financials tab",
          tone: "stable",
          rows: [
            {
              label: locale === "ar" ? "الوصول" : "Access",
              value: copy.openFinancials,
            },
          ],
          relatedTab: "financials",
          relatedSubTab: "wealthMembers",
          actionLabel: copy.openFinancials,
        },
    {
      id: 10,
      title: copy.paymentHold,
      headline: paymentHold ? copy.onHold : copy.paymentClear,
      subtext: paymentHold
        ? copy.paymentHoldSubtext(paymentHold.since)
        : undefined,
      tone: (paymentHold ? "action" : "stable") as OrbitTone,
      rows: paymentHold
        ? [
            {
              label: locale === "ar" ? "الحالة" : "Status",
              value: copy.onHold,
            },
            {
              label: locale === "ar" ? "منذ" : "Since",
              value: paymentHold.since,
            },
            {
              label: locale === "ar" ? "المرجع" : "Reference",
              value: paymentHold.reference,
            },
          ]
        : [
            {
              label: locale === "ar" ? "الحالة" : "Status",
              value: copy.paymentClear,
            },
          ],
      relatedTab: "payments",
      relatedSubTab: "holds",
      actionLabel: copy.viewTab,
    },
    {
      id: 11,
      title: copy.householdIncome,
      headline: formatAed(record.financials.totalHouseholdIncome),
      subtext: copy.earningMember(earners),
      tone: (earners === 0 ? "attention" : "stable") as OrbitTone,
      rows: [
        {
          label: copy.householdIncome,
          value: formatAed(record.financials.totalHouseholdIncome),
        },
        {
          label: locale === "ar" ? "عدد المُتقاضين" : "Earning members",
          value: String(earners),
        },
        ...record.members
          .filter((m) => m.monthlyIncome > 0)
          .map((m) => ({
            label: pickLocalized(m.name, locale),
            value: formatAed(m.monthlyIncome),
          })),
      ],
      relatedTab: "financials",
      relatedSubTab: "cashflow",
      actionLabel: copy.openFinancials,
    },
  ];

  return {
    reference: record.applicationNumber,
    centerTitle: copy.householdDisplayName(pickLocalized(record.hohName, locale)),
    centerSubtitle: "",
    isIndividual: false,
    sections,
    ringOrder: EXECUTIVE_KPI_RING_ORDER,
  };
}