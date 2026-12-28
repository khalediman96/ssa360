import {
  getHouseholdByAppNumber,
  getIndividualByEid,
} from "@/data/360.data";
import {
  applyHouseholdRbac,
  applyIndividualRbac,
  ROLE_PERMISSION_MATRIX,
  type RolePermissions,
} from "@/lib/auth/rbac";
import { buildHouseholdExecutiveKpis } from "@/lib/dashboard/executive-household-kpis";
import { eligibilityStatusLabel } from "@/lib/360/eligibility-display";
import { buildHouseholdExecutiveSummaryItems } from "@/lib/360/household-executive-summary";
import { complianceCaseStatusLabel } from "@/lib/compliance/compliance-case-status-display";
import {
  buildIndividualExecutiveSummaryItems,
  type IndividualExecutiveFieldKey,
} from "@/lib/360/individual-executive-summary";
import type { ExecutiveSummaryIconKey } from "@/lib/360/executive-summary-icons";
import {
  cocBenefitAfterDisplay,
  cocBenefitBeforeDisplay,
  cocBenefitDiffDisplay,
  cocEffectiveTableDisplay,
} from "@/lib/coc/coc-summary-cells";
import {
  cocAffectedMembersSummary,
  cocStatusWithDecision,
  cocTypeSummary,
} from "@/lib/coc/coc-status-display";
import { formatCocDisplayDate } from "@/lib/coc/coc-display";
import {
  localizeProgramName,
  empowermentActivatableStatusLabel,
  programRegistrationStatusLabel,
} from "@/lib/360/empowerment-display";
import { pickLocalized } from "@/lib/utils/localized";
import { formatAed, replaceAedLabel } from "@/lib/utils/formatters";
import type {
  Household360Record,
  Individual360Record,
  ManagementRole,
  TimelineEvent,
  UrlSearchMode,
} from "@/types/360.types";
import type {
  Executive360PdfModel,
  PdfBlock,
  PdfSection,
  PdfSummaryRow,
  ReportCoverFields,
  ReportExportOptions,
} from "@/lib/export/executive-360-pdf-types";
import { pdfBodyFontFamily } from "@/lib/export/pdf-fonts";
import { loadAdssaLogoDataUrl } from "@/lib/export/pdf-logo";
import { mapTimelineEventsToPdf } from "@/lib/export/executive-360-pdf-timeline";
import {
  buildPaymentTrendPdfChart,
  householdFinancialCharts,
  individualFinancialCharts,
} from "@/lib/export/executive-360-pdf-chart-blocks";
import en from "@/i18n/messages/en.json";
import ar from "@/i18n/messages/ar.json";

type TabsMessages = (typeof en)["tabs"];
function messages(locale: string) {
  return locale === "ar" ? ar : en;
}

function tabTitle(locale: string, key: keyof TabsMessages): string {
  const m = messages(locale).tabs;
  const v = m[key];
  return typeof v === "string" ? v : key;
}

function fieldLabel(
  locale: string,
  key: ExecutiveSummaryIconKey | IndividualExecutiveFieldKey,
): string {
  const fields = messages(locale).detail.fields as Record<string, string>;
  const v = fields[key as string];
  return typeof v === "string" ? v : key;
}

function kv(rows: PdfSummaryRow[]): PdfBlock {
  return { kind: "kv", rows };
}

function table(columns: string[], rows: string[][]): PdfBlock {
  return { kind: "table", columns, rows };
}

function loc(locale: string, text: { en: string; ar: string }): string {
  return pickLocalized(text, locale);
}

function money(locale: string, amount: number): string {
  return replaceAedLabel(formatAed(amount, { locale: locale === "ar" ? "ar-AE" : "en-AE" }));
}

function restricted(locale: string): string {
  return locale === "ar" ? "مقيّد" : "Restricted";
}

function buildCoverSection(
  locale: string,
  cover: ReportCoverFields,
  generatedAt: string,
  role: string,
): PdfSection {
  const L = locale === "ar";
  return {
    title: L ? "غلاف التقرير" : "Report cover",
    blocks: [
      kv([
        {
          label: L ? "عنوان التقرير" : "Report title",
          value: cover.reportTitle,
        },
        {
          label: L ? "مقدم إلى (الجهة)" : "Submitted to (entity)",
          value: cover.submittedTo,
        },
        {
          label: L ? "عناية (الشخص)" : "Attention (recipient)",
          value: cover.attention,
        },
        { label: L ? "الموضوع" : "Subject", value: cover.subject },
        {
          label: L ? "الملخص التنفيذي" : "Executive summary",
          value: cover.executiveSummary?.trim() || "—",
        },
        { label: L ? "الدور" : "Role", value: role },
        { label: L ? "تاريخ الإنشاء" : "Generated", value: generatedAt },
      ]),
    ],
  };
}

function buildMetaSection(
  locale: string,
  subject: string,
  role: string,
  generatedAt: string,
): PdfSection {
  const L = locale === "ar";
  return {
    title: L ? "بيانات التقرير" : "Report metadata",
    blocks: [
      kv([
        { label: L ? "الموضوع" : "Subject", value: subject },
        { label: L ? "الدور" : "Role", value: role },
        { label: L ? "تاريخ الإنشاء" : "Generated", value: generatedAt },
      ]),
    ],
  };
}

function buildAlertsSection(
  locale: string,
  alerts: Household360Record["alerts"] | Individual360Record["alerts"],
): PdfSection {
  const L = locale === "ar";
  if (!alerts.length) {
    return {
      id: "managementAlerts",
      title: L ? "تنبيهات الإدارة" : "Management alerts",
      blocks: [kv([{ label: L ? "الحالة" : "Status", value: L ? "لا توجد تنبيهات" : "No alerts" }])],
    };
  }
  return {
    id: "managementAlerts",
    title: L ? "تنبيهات الإدارة" : "Management alerts",
    blocks: [
      table(
        [
          L ? "الخطورة" : "Severity",
          L ? "العنوان" : "Title",
          L ? "الشخص" : "Person",
          L ? "الحالة" : "Status",
          L ? "التاريخ" : "Date",
        ],
        alerts.map((a) => [
          a.severity,
          loc(locale, a.title),
          loc(locale, a.personName),
          loc(locale, a.status),
          a.date,
        ]),
      ),
    ],
  };
}

function buildTimelineSection(
  locale: string,
  events: TimelineEvent[],
  options?: { defaultApplicationVersion?: string },
): PdfSection {
  const L = locale === "ar";
  const t = messages(locale).detail.timeline;
  if (!events.length) {
    return {
      id: "timeline",
      title: tabTitle(locale, "timeline"),
      blocks: [
        kv([
          {
            label: L ? "الأحداث" : "Events",
            value: L ? "لا توجد أحداث مسجّلة" : "No events on record",
          },
        ]),
      ],
    };
  }
  const entries = mapTimelineEventsToPdf(locale, events, {
    defaultApplicationVersion: options?.defaultApplicationVersion,
    sortOrder: "desc",
  });
  const intro = t.showingCount.replace("{count}", String(entries.length));
  return {
    id: "timeline",
    title: tabTitle(locale, "timeline"),
    blocks: [{ kind: "timeline", entries, intro }],
  };
}

function applyReportOptions(
  sections: PdfSection[],
  reportOptions?: ReportExportOptions,
): PdfSection[] {
  if (!reportOptions) return sections;

  let next = sections;
  if (reportOptions.sectionIds?.length) {
    const allowed = new Set(reportOptions.sectionIds);
    next = next.filter((s) => {
      if (!s.id) return Boolean(reportOptions.cover);
      return allowed.has(s.id);
    });
  }

  if (reportOptions.comments && Object.keys(reportOptions.comments).length) {
    next = next.map((s) => {
      if (!s.id) return s;
      const comment = reportOptions.comments![s.id];
      if (!comment?.trim()) return s;
      return { ...s, executiveComment: comment.trim() };
    });
  }

  return next;
}

function buildHouseholdSections(
  record: Household360Record,
  locale: string,
  perms: RolePermissions,
): PdfSection[] {
  const sections: PdfSection[] = [];
  const L = locale === "ar";

  const kpis = buildHouseholdExecutiveKpis(record, locale);
  sections.push({
    id: "executiveKpis",
    title: L ? "مؤشرات الأداء التنفيذية" : "Executive KPIs",
    blocks: [
      kv(
        kpis.map((k) => ({
          label: k.label,
          value: replaceAedLabel(k.hint ? `${k.value} (${k.hint})` : k.value),
        })),
      ),
    ],
  });

  const summaryItems = buildHouseholdExecutiveSummaryItems(
    record,
    locale,
    record.applicationSummary!,
    {
      none: "—",
      eligibilityLine: (status, date) =>
        L ? `${status} · تقييم ${date}` : `${status} · assessed ${date}`,
      paymentHoldLine: (since, holdNumber) =>
        L
          ? `نشط · منذ ${since} (${holdNumber})`
          : `Active · since ${since} (${holdNumber})`,
      fundRecoveryLine: (amount, caseNumber) =>
        L ? `${amount} متبقية (${caseNumber})` : `${amount} remaining (${caseNumber})`,
    },
  );
  sections.push({
    id: "overview",
    title: tabTitle(locale, "overview"),
    blocks: [
      kv(
        summaryItems.map((item) => ({
          label: fieldLabel(locale, item.key as ExecutiveSummaryIconKey),
          value: replaceAedLabel(item.value),
        })),
      ),
    ],
  });

  sections.push(buildAlertsSection(locale, record.alerts));

  const memCols = L
    ? ["الهوية", "الاسم", "العلاقة", "الحالة", "الدخل", "المخصص"]
    : ["EID", "Name", "Relation", "Status", "Income", "Benefit"];
  sections.push({
    id: "appHousehold",
    title: tabTitle(locale, "appHousehold"),
    blocks: [
      kv([
        { label: L ? "رقم الطلب" : "Application", value: record.applicationNumber },
        {
          label: L ? "رب الأسرة" : "Head of household",
          value: loc(locale, record.hohName),
        },
        { label: L ? "الإصدار" : "Version", value: record.applicationVersion },
        {
          label: L ? "خط الدعم" : "Support line",
          value: loc(locale, record.supportLine),
        },
        { label: L ? "الحالة" : "Status", value: record.currentStatus },
      ]),
      table(
        memCols,
        record.members.map((m) => [
          m.eid,
          loc(locale, m.name),
          loc(locale, m.relationshipToHoh),
          m.status,
          money(locale, m.monthlyIncome),
          money(locale, m.attributedBenefit),
        ]),
      ),
    ],
  });

  const coc = messages(locale).detail.coc;
  sections.push({
    id: "cocSummary",
    title: coc.summaryTitle,
    blocks: [
      table(
        [
          coc.colNumber,
          coc.colType,
          coc.colMembers,
          coc.colSubmitted,
          coc.colStatus,
          coc.colEffective,
          coc.colBenefitBefore,
          coc.colBenefitAfter,
          coc.colDifference,
        ],
        [...record.householdCocHistory]
          .sort((a, b) => b.submittedDate.localeCompare(a.submittedDate))
          .map((c) => [
            c.cocNumber,
            cocTypeSummary(c, locale),
            cocAffectedMembersSummary(c, locale),
            formatCocDisplayDate(c.submittedDate, locale),
            cocStatusWithDecision(c, locale),
            cocEffectiveTableDisplay(c),
            replaceAedLabel(cocBenefitBeforeDisplay(c)),
            replaceAedLabel(cocBenefitAfterDisplay(c)),
            replaceAedLabel(cocBenefitDiffDisplay(c, locale)),
          ]),
      ),
    ],
  });

  if (record.milestoneSteps?.length) {
    sections.push({
      id: "appHousehold",
      title: L ? "مراحل الطلب" : "Application milestones",
      blocks: [
        table(
          [L ? "المرحلة" : "Stage", L ? "التاريخ" : "Date", L ? "الحالة" : "Status"],
          record.milestoneSteps.map((s) => [
            loc(locale, s.label),
            s.date ?? "—",
            s.stepStatus ?? (s.isCurrent ? "current" : "—"),
          ]),
        ),
      ],
    });
  }

  const finBlocks: PdfBlock[] = [
    kv([
      {
        label: L ? "الأهلية" : "Eligibility",
        value: `${eligibilityStatusLabel(record.eligibility.status, locale)} · ${record.eligibility.assessmentDate}`,
      },
      {
        label: L ? "إجمالي دخل الأسرة" : "Household income",
        value: perms.canViewIncome
          ? money(locale, record.financials.totalHouseholdIncome)
          : restricted(locale),
      },
      {
        label: L ? "إجمالي المخصص" : "Total benefit",
        value: money(locale, record.financials.totalBenefitAmount),
      },
      {
        label: L ? "الخصومات" : "Deductions",
        value: money(locale, record.financials.totalDeductions),
      },
      {
        label: L ? "صافي المستحق" : "Net payable",
        value: money(locale, record.financials.netPayableBenefit),
      },
    ]),
  ];

  finBlocks.push(
    ...householdFinancialCharts(
      locale,
      record,
      perms.canViewIncome,
      perms.canViewWealth,
    ),
  );

  if (perms.canViewWealth && record.householdWealth) {
    const w = record.householdWealth;
    finBlocks.push(
      kv([
        {
          label: L ? "إجمالي الثروة" : "Combined wealth",
          value: money(locale, w.totalCombinedWealth),
        },
        {
          label: L ? "تجاوز الحد" : "Threshold exceeded",
          value: w.thresholdExceeded ? (L ? "نعم" : "Yes") : L ? "لا" : "No",
        },
      ]),
    );
  }

  if (perms.canViewDeductions && record.deductions?.length) {
    finBlocks.push(
      table(
        [
          L ? "المعرف" : "ID",
          L ? "النوع" : "Type",
          L ? "شهري" : "Monthly",
          L ? "متبقي" : "Remaining",
          L ? "نشط" : "Active",
        ],
        record.deductions.map((d) => [
          d.deductionId,
          loc(locale, d.deductionType),
          money(locale, d.monthlyDeduction),
          money(locale, d.remainingAmount),
          d.isActive ? (L ? "نعم" : "Yes") : L ? "لا" : "No",
        ]),
      ),
    );
  }

  sections.push({
    id: "financials",
    title: tabTitle(locale, "financials"),
    blocks: finBlocks,
  });

  if (record.paymentHistory?.length) {
    const paymentBlocks: PdfBlock[] = [];
    const paymentChart = buildPaymentTrendPdfChart(locale, record.paymentHistory);
    if (paymentChart) paymentBlocks.push(paymentChart);
    paymentBlocks.push(
      table(
        [
          L ? "الدورة" : "Cycle",
          L ? "المجدول" : "Scheduled",
          L ? "الصافي" : "Net",
          L ? "الحالة" : "Status",
        ],
        record.paymentHistory.map((p) => [
          p.cycleLabel,
          p.scheduledDate,
          money(locale, p.netAmount),
          p.status,
        ]),
      ),
    );
    sections.push({
      id: "payments",
      title: tabTitle(locale, "payments"),
      blocks: paymentBlocks,
    });
  }

  if (record.paymentHolds?.length) {
    sections.push({
      id: "paymentHolds",
      title: L ? "حجوزات الدفع" : "Payment holds",
      blocks: [
        table(
          [
            L ? "الرقم" : "Hold",
            L ? "من" : "Start",
            L ? "المبلغ" : "Amount",
            L ? "الحالة" : "Status",
          ],
          record.paymentHolds.map((h) => [
            h.holdNumber,
            h.startDate,
            money(locale, h.amount),
            h.status,
          ]),
        ),
      ],
    });
  }

  if (record.fundRecovery?.length) {
    sections.push({
      id: "fundRecovery",
      title: L ? "استرداد الأموال" : "Fund recovery",
      blocks: [
        table(
          [
            L ? "القضية" : "Case",
            L ? "المتبقي" : "Remaining",
            L ? "شهري" : "Monthly",
            L ? "الحالة" : "Status",
          ],
          record.fundRecovery.map((f) => [
            f.caseNumber,
            money(locale, f.remainingAmount),
            money(locale, f.monthlyRecovery),
            loc(locale, f.status),
          ]),
        ),
      ],
    });
  }

  if (record.homeVisits?.length) {
    sections.push({
      id: "visits",
      title: tabTitle(locale, "visits"),
      blocks: [
        table(
          [
            L ? "الزيارة" : "Visit",
            L ? "النوع" : "Type",
            L ? "التاريخ" : "Date",
            L ? "الحالة" : "Status",
            L ? "SLA" : "SLA",
          ],
          record.homeVisits.map((v) => [
            v.visitId,
            loc(locale, v.visitType),
            v.visitDate,
            v.status,
            v.slaStatus ?? "—",
          ]),
        ),
      ],
    });
  }

  sections.push({
    id: "empowerment",
    title: tabTitle(locale, "empowerment"),
    blocks: [
      kv([
        {
          label: L ? "أفراد قابلين للتمكين" : "Activatable members",
          value: String(
            record.members.filter((m) => m.empowermentStatus === "Activatable")
              .length,
          ),
        },
      ]),
    ],
  });

  if (perms.canViewCompliance) {
    const compRows: string[][] = [];
    for (const c of record.complianceCases ?? []) {
      compRows.push([
        c.caseNumber,
        loc(locale, c.caseType),
        complianceCaseStatusLabel(c.currentStatus, locale),
        money(locale, c.financialImpact),
      ]);
    }
    for (const r of record.rejectCases) {
      compRows.push([
        r.caseNumber,
        loc(locale, r.caseType),
        r.currentStatus,
        loc(locale, r.impactOnBenefit),
      ]);
    }
    sections.push({
      id: "casesCompliance",
      title: tabTitle(locale, "casesCompliance"),
      blocks: [
        table(
          [
            L ? "القضية" : "Case",
            L ? "النوع" : "Type",
            L ? "الحالة" : "Status",
            L ? "التأثير" : "Impact",
          ],
          compRows,
        ),
      ],
    });
  }

  sections.push(
    buildTimelineSection(locale, record.fullTimeline, {
      defaultApplicationVersion: record.applicationVersion,
    }),
  );

  return sections;
}

function buildIndividualSections(
  record: Individual360Record,
  locale: string,
  perms: RolePermissions,
): PdfSection[] {
  const sections: PdfSection[] = [];
  const L = locale === "ar";
  const p = record.profile;

  sections.push({
    id: "executiveKpis",
    title: L ? "مؤشرات الأداء التنفيذية" : "Executive KPIs",
    blocks: [
      kv([
        {
          label: L ? "الأهلية" : "Eligibility",
          value: eligibilityStatusLabel(record.eligibility.status, locale),
        },
        {
          label: L ? "صافي المخصص" : "Net benefit",
          value: money(locale, record.benefits.householdLevel.netPayableBenefit),
        },
        {
          label: L ? "الدخل" : "Income",
          value: perms.canViewIncome
            ? money(locale, record.income.totalMonthlyIncome)
            : restricted(locale),
        },
        { label: L ? "التنبيهات" : "Alerts", value: String(record.alerts.length) },
      ]),
    ],
  });

  const summaryItems = buildIndividualExecutiveSummaryItems(
    record,
    locale,
    perms,
    {
      none: "—",
      restricted: restricted(locale),
      roleHead: L ? "رب الأسرة" : "Head of household",
      roleMember: L ? "فرد من الأسرة" : "Family member",
      relationshipSelf: L ? "نفسه" : "Self",
      paymentHoldLine: (since, holdNumber) =>
        L
          ? `نشط · منذ ${since} (${holdNumber})`
          : `Active · since ${since} (${holdNumber})`,
      fundRecoveryLine: (amount, percent) =>
        L
          ? `متبقي ${amount} (${percent}%)`
          : `${amount} remaining (${percent}%)`,
    },
  );
  sections.push({
    id: "overview",
    title: tabTitle(locale, "overview"),
    blocks: [
      kv(
        summaryItems.map((item) => ({
          label: fieldLabel(locale, item.key),
          value: replaceAedLabel(item.value),
        })),
      ),
    ],
  });

  sections.push(buildAlertsSection(locale, record.alerts));

  sections.push({
    id: "appHousehold",
    title: tabTitle(locale, "appHousehold"),
    blocks: [
      kv([
        { label: L ? "الهوية" : "Emirates ID", value: p.eid },
        { label: L ? "الاسم" : "Name", value: loc(locale, p.fullName) },
        { label: L ? "الجنسية" : "Nationality", value: loc(locale, p.nationality) },
        { label: L ? "العنوان" : "Address", value: loc(locale, p.currentAddress) },
      ]),
      kv([
        {
          label: messages(locale).detail.sspApplicationMembership.policyBannerTitle,
          value: messages(locale).detail.sspApplicationMembership.policyBannerBody,
        },
      ]),
      table(
        [
          L ? "الطلب" : "Application",
          L ? "النوع" : "Type",
          L ? "الحالة" : "Status",
          messages(locale).detail.sspApplicationMembership.relationshipColumn,
          messages(locale).detail.sspApplicationMembership.hohColumn,
        ],
        record.applications.map((a) => [
          a.applicationNumber,
          loc(locale, a.applicationType),
          a.applicationStatus,
          loc(locale, a.relationshipToHoh),
          loc(locale, a.hohName),
        ]),
      ),
    ],
  });

  const coc = messages(locale).detail.coc;
  sections.push({
    id: "cocSummary",
    title: coc.summaryTitle,
    blocks: [
      table(
        [
          coc.colNumber,
          coc.colType,
          coc.colSubmitted,
          coc.colStatus,
        ],
        record.cocHistory.map((c) => [
          c.cocNumber,
          cocTypeSummary(c, locale),
          formatCocDisplayDate(c.submittedDate, locale),
          cocStatusWithDecision(c, locale),
        ]),
      ),
    ],
  });

  const finBlocks: PdfBlock[] = [
    kv([
      {
        label: L ? "الأهلية" : "Eligibility",
        value: `${eligibilityStatusLabel(record.eligibility.status, locale)} · ${record.eligibility.assessmentDate}`,
      },
      {
        label: L ? "الدخل الشهري" : "Monthly income",
        value: perms.canViewIncome
          ? money(locale, record.income.totalMonthlyIncome)
          : restricted(locale),
      },
      {
        label: L ? "صافي المخصص" : "Net benefit",
        value: money(locale, record.benefits.householdLevel.netPayableBenefit),
      },
    ]),
  ];

  finBlocks.push(
    ...individualFinancialCharts(locale, record, perms.canViewIncome),
  );

  if (perms.canViewIncome && record.income.sources.length) {
    finBlocks.push(
      table(
        [
          L ? "المصدر" : "Source",
          L ? "النوع" : "Type",
          L ? "شهري" : "Monthly",
        ],
        record.income.sources.map((s) => [
          loc(locale, s.source),
          loc(locale, s.incomeType),
          money(locale, s.monthlyAmount),
        ]),
      ),
    );
  }

  if (perms.canViewWealth && record.wealth) {
    finBlocks.push(
      kv([
        {
          label: L ? "العقارات" : "Properties",
          value: String(record.wealth.totalProperties.count),
        },
        {
          label: L ? "المركبات" : "Vehicles",
          value: String(record.wealth.totalVehicles.count),
        },
      ]),
    );
  }

  if (perms.canViewDeductions && record.deductions?.length) {
    finBlocks.push(
      table(
        [L ? "المعرف" : "ID", L ? "شهري" : "Monthly", L ? "نشط" : "Active"],
        record.deductions.map((d) => [
          d.deductionId,
          money(locale, d.monthlyDeduction),
          d.isActive ? (L ? "نعم" : "Yes") : L ? "لا" : "No",
        ]),
      ),
    );
  }

  sections.push({
    id: "financials",
    title: tabTitle(locale, "financials"),
    blocks: finBlocks,
  });

  const ep = record.empowerment;
  sections.push({
    id: "empowerment",
    title: tabTitle(locale, "empowerment"),
    blocks: [
      kv([
        {
          label: L ? "قابل للتمكين" : "Activatable",
          value: empowermentActivatableStatusLabel(ep.activatableStatus, locale),
        },
        {
          label: localizeProgramName("Nafis", locale),
          value: programRegistrationStatusLabel(ep.nafis.registered, locale),
        },
        {
          label: localizeProgramName("Mawaheb", locale),
          value: programRegistrationStatusLabel(
            ep.mawaheb.registered,
            locale,
          ),
        },
      ]),
    ],
  });

  if (perms.canViewCompliance) {
    sections.push({
      id: "casesCompliance",
      title: tabTitle(locale, "casesCompliance"),
      blocks: [
        table(
          [L ? "القضية" : "Case", L ? "النوع" : "Type", L ? "الحالة" : "Status"],
          [
            ...(record.complianceCases ?? []).map((c) => [
              c.caseNumber,
              loc(locale, c.caseType),
              complianceCaseStatusLabel(c.currentStatus, locale),
            ]),
            ...record.rejectCases.map((r) => [
              r.caseNumber,
              loc(locale, r.caseType),
              r.currentStatus,
            ]),
          ],
        ),
      ],
    });
  }

  if (record.paymentHistory?.length) {
    const paymentBlocks: PdfBlock[] = [];
    const paymentChart = buildPaymentTrendPdfChart(locale, record.paymentHistory);
    if (paymentChart) paymentBlocks.push(paymentChart);
    paymentBlocks.push(
      table(
        [L ? "الدورة" : "Cycle", L ? "الصافي" : "Net", L ? "الحالة" : "Status"],
        record.paymentHistory.map((p) => [
          p.cycleLabel,
          money(locale, p.netAmount),
          p.status,
        ]),
      ),
    );
    sections.push({
      id: "payments",
      title: tabTitle(locale, "payments"),
      blocks: paymentBlocks,
    });
  }

  sections.push(buildTimelineSection(locale, record.timeline));

  return sections;
}

export async function resolveExportReport(
  subject: string,
  mode: UrlSearchMode,
  role: ManagementRole,
  locale: string,
  generatedAt: string,
  reportOptions?: ReportExportOptions,
): Promise<Executive360PdfModel | null> {
  const perms = ROLE_PERMISSION_MATRIX[role];
  const logoSrc = await loadAdssaLogoDataUrl();
  const bodyFont = pdfBodyFontFamily(locale);
  const direction = locale === "ar" ? "rtl" : "ltr";
  const L = locale === "ar";

  if (mode === "eid") {
    const raw = getIndividualByEid(subject);
    if (!raw) return null;
    const record = applyIndividualRbac(raw, role);
    const preamble = reportOptions?.cover
      ? buildCoverSection(locale, reportOptions.cover, generatedAt, role)
      : buildMetaSection(locale, subject, role, generatedAt);
    const sections = applyReportOptions(
      [preamble, ...buildIndividualSections(record, locale, perms)],
      reportOptions,
    );
    const docTitle =
      reportOptions?.cover?.reportTitle?.trim() ||
      (L ? "ملف الفرد التنفيذي 360°" : "SSP Executive 360° — Individual");
    return {
      locale,
      direction,
      bodyFont,
      logoSrc,
      view: "individual",
      subject,
      generatedAt,
      role,
      title: docTitle,
      cover: reportOptions?.cover,
      sections,
    };
  }

  const raw = getHouseholdByAppNumber(subject);
  if (!raw) return null;
  const record = applyHouseholdRbac(raw, role);
  const preamble = reportOptions?.cover
    ? buildCoverSection(locale, reportOptions.cover, generatedAt, role)
    : buildMetaSection(locale, subject, role, generatedAt);
  const sections = applyReportOptions(
    [preamble, ...buildHouseholdSections(record, locale, perms)],
    reportOptions,
  );
  const docTitle =
    reportOptions?.cover?.reportTitle?.trim() ||
    (L ? "ملف الأسرة التنفيذي 360°" : "SSP Executive 360° — Household");
  return {
    locale,
    direction,
    bodyFont,
    logoSrc,
    view: "household",
    subject,
    generatedAt,
    role,
    title: docTitle,
    cover: reportOptions?.cover,
    sections,
  };
}

export type { PdfSummaryRow };
export function resolveExportSummary(
  subject: string,
  mode: UrlSearchMode,
  role: ManagementRole,
  locale: string,
): { title: string; rows: PdfSummaryRow[]; view: "household" | "individual" } | null {
  if (mode === "eid") {
    const raw = getIndividualByEid(subject);
    if (!raw) return null;
    const record = applyIndividualRbac(raw, role);
    const L = locale === "ar";
    const items = buildIndividualExecutiveSummaryItems(record, locale, ROLE_PERMISSION_MATRIX[role], {
      none: "—",
      restricted: L ? "مقيّد" : "Restricted",
      roleHead: L ? "رب الأسرة" : "Head of household",
      roleMember: L ? "فرد من الأسرة" : "Family member",
      relationshipSelf: L ? "نفسه" : "Self",
      paymentHoldLine: (since, holdNumber) =>
        L
          ? `نشط · منذ ${since} (${holdNumber})`
          : `Active · since ${since} (${holdNumber})`,
      fundRecoveryLine: (amount, percent) =>
        L
          ? `متبقي ${amount} (${percent}%)`
          : `${amount} remaining (${percent}%)`,
    });
    return {
      view: "individual",
      title: locale === "ar" ? "ملف الفرد التنفيذي 360°" : "SSP Executive 360° — Individual",
      rows: items.map((item) => ({
        label: fieldLabel(locale, item.key),
        value: replaceAedLabel(item.value),
      })),
    };
  }
  const raw = getHouseholdByAppNumber(subject);
  if (!raw) return null;
  const hh = applyHouseholdRbac(raw, role);
  const items = buildHouseholdExecutiveSummaryItems(hh, locale, hh.applicationSummary!, {
    none: "—",
    eligibilityLine: (s, d) => (locale === "ar" ? `${s} · ${d}` : `${s} · ${d}`),
    paymentHoldLine: (s, n) => `${s} (${n})`,
    fundRecoveryLine: (a, n) => `${a} (${n})`,
  });
  return {
    view: "household",
    title: locale === "ar" ? "ملف الأسرة التنفيذي 360°" : "SSP Executive 360° — Household",
    rows: items.map((item) => ({
      label: fieldLabel(locale, item.key as ExecutiveSummaryIconKey),
      value: replaceAedLabel(item.value),
    })),
  };
}