"use client";

import { useTranslations } from "next-intl";
import type { IncomeSourceItem, Individual360Record } from "@/types/360.types";
import { DetailTableAccordion } from "@/components/dashboard-360/detail/DetailTableAccordion";
import { DetailDataTable } from "@/components/dashboard-360/detail/DetailDataTable";
import { SummaryStatTiles } from "@/components/dashboard-360/detail/SummaryStatTiles";
import { formatAed } from "@/lib/utils/formatters";
import { pickLocalized } from "@/lib/utils/localized";
import {
  groupIncomeSourcesByCategory,
  INCOME_CATEGORY_KEYS,
  type IncomeCategoryKey,
} from "@/lib/360/income-categories";
import { incomeAmountTriplet } from "@/lib/360/income-amounts";

type IncomeTableRow = {
  categoryKey: IncomeCategoryKey;
  source: IncomeSourceItem | null;
  rowKey: string;
};

function buildIncomeTableRows(sources: IncomeSourceItem[]): IncomeTableRow[] {
  const groups = groupIncomeSourcesByCategory(sources);
  const rows: IncomeTableRow[] = [];
  for (const key of INCOME_CATEGORY_KEYS) {
    const group = groups.find((g) => g.categoryKey === key);
    const groupSources = group?.sources ?? [];
    if (groupSources.length === 0) {
      rows.push({
        categoryKey: key,
        source: null,
        rowKey: `${key}-empty`,
      });
      continue;
    }
    for (const source of groupSources) {
      rows.push({
        categoryKey: key,
        source,
        rowKey: source.id,
      });
    }
  }
  return rows;
}

export function Income360Panel({
  income,
  canIncome,
  restrictedLabel,
  locale,
}: {
  income: Individual360Record["income"];
  canIncome: boolean;
  restrictedLabel: string;
  locale: string;
}) {
  const t = useTranslations("detail.financial");

  if (!canIncome) {
    return <p className="text-sm text-[var(--text-muted)]">{restrictedLabel}</p>;
  }

  const flatRows = buildIncomeTableRows(income.sources);

  return (
    <div className="executive-financial-cashflow-layout">
      <SummaryStatTiles
        items={[
          {
            label: t("totalMonthlyIncome"),
            value: formatAed(income.totalMonthlyIncome),
            iconKey: "individualIncome",
          },
          {
            label: t("declaredIncome"),
            value: formatAed(income.declaredTotal),
            iconKey: "supportLine",
          },
          {
            label: t("verifiedIncome"),
            value: formatAed(income.verifiedTotal),
            iconKey: "eligibility",
          },
          {
            label: t("eligibilityUsedIncome"),
            value: formatAed(income.eligibilityUsedTotal),
            iconKey: "eligibilityStatus",
          },
        ]}
      />
      <DetailTableAccordion title={t("incomeTitle")}>
        <DetailDataTable
          compact
          columns={[
            {
              key: "cat",
              header: t("category"),
              render: (row) => t(`incomeCategories.${row.categoryKey}`),
            },
            {
              key: "type",
              header: locale === "ar" ? "النوع" : "Type",
              render: (row) =>
                row.source
                  ? pickLocalized(row.source.incomeType, locale)
                  : "—",
            },
            {
              key: "amt",
              header: t("monthlyAmount"),
              render: (row) =>
                row.source
                  ? formatAed(
                      incomeAmountTriplet(row.source).eligibilityUsed ||
                        row.source.monthlyAmount,
                    )
                  : "—",
            },
            {
              key: "decl",
              header: t("declaredIncome"),
              render: (row) =>
                row.source
                  ? formatAed(incomeAmountTriplet(row.source).declared)
                  : "—",
            },
            {
              key: "ver",
              header: t("verifiedIncome"),
              render: (row) =>
                row.source
                  ? formatAed(incomeAmountTriplet(row.source).verified)
                  : "—",
            },
            {
              key: "src",
              header: t("dataSource"),
              render: (row) =>
                row.source
                  ? pickLocalized(row.source.source, locale)
                  : t("noSourceInCategory"),
            },
            {
              key: "lv",
              header: t("lastVerified"),
              render: (row) =>
                row.source?.provenance.lastVerifiedAt ?? "—",
            },
          ]}
          rows={flatRows}
          getRowKey={(row) => row.rowKey}
        />
      </DetailTableAccordion>
    </div>
  );
}