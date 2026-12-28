import type { FundRecoveryCase } from "@/types/360.types";
import type { DetailColumn } from "@/components/dashboard-360/detail/DetailDataTable";
import { pickLocalized } from "@/lib/utils/localized";
import { formatAed } from "@/lib/utils/formatters";

export function fundRecoveryTableColumns(
  locale: string,
): DetailColumn<FundRecoveryCase>[] {
  return [
    {
      key: "case",
      header: locale === "ar" ? "الملف" : "Case",
      render: (r) => r.caseNumber,
    },
    {
      key: "level",
      header: locale === "ar" ? "المستوى" : "Level",
      render: (r) => r.level,
    },
    {
      key: "reason",
      header: locale === "ar" ? "السبب" : "Reason",
      render: (r) => pickLocalized(r.reason, locale),
    },
    {
      key: "orig",
      header: locale === "ar" ? "أصلي" : "Original",
      render: (r) => formatAed(r.originalAmount),
    },
    {
      key: "rec",
      header: locale === "ar" ? "مسترد" : "Recovered",
      render: (r) => formatAed(r.recoveredAmount),
    },
    {
      key: "rem",
      header: locale === "ar" ? "المتبقي" : "Remaining",
      render: (r) => formatAed(r.remainingAmount),
    },
    {
      key: "monthly",
      header: locale === "ar" ? "شهري" : "Monthly",
      render: (r) => formatAed(r.monthlyRecovery),
    },
    {
      key: "period",
      header: locale === "ar" ? "الفترة" : "Period",
      render: (r) => `${r.periodStart} – ${r.periodEnd}`,
    },
  ];
}