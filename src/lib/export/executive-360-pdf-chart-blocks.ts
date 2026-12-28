import { getSupportLineAmount } from "@/lib/360/detail-selectors";
import { formatAed } from "@/lib/utils/formatters";
import type {
  Household360Record,
  Individual360Record,
  PaymentCycle,
} from "@/types/360.types";
import type {
  PdfChartBlock,
  PdfPaymentChartPoint,
} from "@/lib/export/executive-360-pdf-types";
import en from "@/i18n/messages/en.json";
import ar from "@/i18n/messages/ar.json";

function finMessages(locale: string) {
  const m = locale === "ar" ? ar : en;
  return m.detail.financial;
}

export function buildSupportLinePdfChart(
  locale: string,
  income: number,
  benefit: number,
  supportLine: number,
): PdfChartBlock {
  const t = finMessages(locale);
  const safeIncome = Math.max(0, income);
  const safeLine = Math.max(0, supportLine);
  const safeBenefit = Math.max(0, benefit);
  const gap = safeLine > safeIncome ? safeLine - safeIncome : safeIncome - safeLine;
  const belowLine = safeIncome < safeLine;
  const gapAmount = formatAed(gap, {
    locale: locale === "ar" ? "ar-AE" : "en-AE",
  });
  const gapCaption = belowLine
    ? t.chartGapBelowSupportLine.replace("{amount}", gapAmount)
    : t.chartGapAboveSupportLine.replace("{amount}", gapAmount);

  return {
    kind: "chart",
    variant: "supportLine",
    title: t.cashflowVsSupportLine,
    caption: `${gapCaption} — ${t.chartCompareFootnote}`,
    income: safeIncome,
    benefit: safeBenefit,
    supportLine: safeLine,
    labels: {
      income: t.chartIncomeLabel,
      benefit: t.chartNetBenefitLabel,
      supportLine: t.supportLineThreshold,
    },
  };
}

export function buildWealthComparePdfChart(
  locale: string,
  wealth: number,
  limit: number,
): PdfChartBlock {
  const t = finMessages(locale);
  const safeWealth = Math.max(0, wealth);
  const safeLimit = Math.max(0, limit);
  return {
    kind: "chart",
    variant: "wealthCompare",
    title: t.wealthVsThreshold,
    caption: t.chartWealthThresholdFootnote,
    wealth: safeWealth,
    limit: safeLimit,
    labels: {
      assessed: t.chartWealthSeriesAssessed,
      limit: t.chartWealthSeriesLimit,
    },
  };
}

function paymentStatusKind(
  status: PaymentCycle["status"],
): PdfPaymentChartPoint["statusKind"] {
  if (status === "OnHold") return "hold";
  if (status === "Scheduled" || status === "Pending") return "scheduled";
  return "paid";
}

export function buildPaymentTrendPdfChart(
  locale: string,
  cycles: PaymentCycle[],
): PdfChartBlock | null {
  if (!cycles.length) return null;
  const m = locale === "ar" ? ar : en;
  const pay = m.detail.payments;
  const points: PdfPaymentChartPoint[] = cycles.map((c) => {
    const parts = c.cycleLabel.trim().split(/\s+/);
    const short = (parts[0] ?? c.cycleLabel).slice(0, 3);
    return {
      label: short,
      net: Math.max(0, c.netAmount),
      statusKind: paymentStatusKind(c.status),
    };
  });

  return {
    kind: "chart",
    variant: "paymentTrend",
    title: m.tabs.payments,
    caption: pay.trendHint,
    points,
    labels: {
      paid: pay.statusPaid,
      hold: pay.statusOnHold,
      scheduled: pay.statusScheduled,
    },
  };
}

export function individualFinancialCharts(
  locale: string,
  record: Individual360Record,
  canViewIncome: boolean,
): PdfChartBlock[] {
  const blocks: PdfChartBlock[] = [];
  if (canViewIncome) {
    const supportLine =
      getSupportLineAmount(record) ?? record.eligibility.eligibilityThreshold;
    blocks.push(
      buildSupportLinePdfChart(
        locale,
        record.income.eligibilityUsedTotal,
        record.benefits.householdLevel.netPayableBenefit,
        supportLine,
      ),
    );
  }
  return blocks;
}

export function householdFinancialCharts(
  locale: string,
  record: Household360Record,
  canViewIncome: boolean,
  canViewWealth: boolean,
): PdfChartBlock[] {
  const blocks: PdfChartBlock[] = [];
  if (canViewIncome) {
    const supportLine =
      record.supportLineAmount ?? record.eligibility.eligibilityThreshold;
    blocks.push(
      buildSupportLinePdfChart(
        locale,
        record.financials.totalHouseholdIncome,
        record.financials.netPayableBenefit,
        supportLine,
      ),
    );
  }
  if (canViewWealth && record.householdWealth) {
    const w = record.householdWealth;
    const limit =
      w.wealthThreshold ??
      Math.max(w.totalCombinedWealth * 1.05, 1);
    blocks.push(
      buildWealthComparePdfChart(locale, w.totalCombinedWealth, limit),
    );
  }
  return blocks;
}