"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { DeductionItem } from "@/types/360.types";
import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";
import { DetailTableAccordion } from "@/components/dashboard-360/detail/DetailTableAccordion";
import { DetailDataTable } from "@/components/dashboard-360/detail/DetailDataTable";
import { DeductionActiveIcon } from "@/components/ui/DeductionActiveIcon";
import { TableTruncate } from "@/components/dashboard-360/detail/TableTruncate";
import { DeductionDetailSidesheet } from "@/components/dashboard-360/detail/financial/DeductionDetailSidesheet";
import { formatAed } from "@/lib/utils/formatters";
import { pickLocalized } from "@/lib/utils/localized";
import { DetailEmptyState } from "@/components/ui/EmptyState";

const TRUNCATE_CELL = "executive-detail-table__cell--truncate";
const ACTION_CELL = "executive-detail-table__cell--action";

export function DeductionsPanel({
  deductions,
  canView,
  restrictedLabel,
  locale,
  onNavigateTab,
}: {
  deductions?: DeductionItem[];
  canView: boolean;
  restrictedLabel: string;
  locale: string;
  onNavigateTab?: (tab: TabId, subTab?: string) => void;
}) {
  const t = useTranslations("detail.financial");
  const tEmpty = useTranslations("detail.empty");
  const [selected, setSelected] = useState<DeductionItem | null>(null);

  if (!canView) {
    return <p className="text-sm text-[var(--text-muted)]">{restrictedLabel}</p>;
  }
  if (!deductions?.length) {
    return (
      <DetailEmptyState message={tEmpty("noData")} icon="table" />
    );
  }

  return (
    <>
      <DetailTableAccordion title={t("deductionsTitle")}>
        <DetailDataTable
          compact
          tableClassName="executive-detail-table--truncate executive-detail-table--deductions"
          columns={[
            {
              key: "id",
              header: t("deductionId"),
              className: TRUNCATE_CELL,
              render: (d) => (
                <TableTruncate title={d.deductionId}>
                  {d.deductionId}
                </TableTruncate>
              ),
            },
            {
              key: "type",
              header: t("deductionType"),
              className: TRUNCATE_CELL,
              render: (d) => {
                const text = pickLocalized(d.deductionType, locale);
                return <TableTruncate title={text}>{text}</TableTruncate>;
              },
            },
            {
              key: "reason",
              header: t("deductionReason"),
              className: TRUNCATE_CELL,
              render: (d) => {
                const text = pickLocalized(d.deductionReason, locale);
                return <TableTruncate title={text}>{text}</TableTruncate>;
              },
            },
            {
              key: "monthly",
              header: t("monthlyDeduction"),
              className: "executive-detail-table__cell--monthly",
              render: (d) => formatAed(d.monthlyDeduction),
            },
            {
              key: "active",
              header: locale === "ar" ? "نشط" : "Active",
              className: "executive-detail-table__cell--deduction-active",
              render: (d) => (
                <DeductionActiveIcon
                  active={d.isActive}
                  activeLabel={t("active")}
                  inactiveLabel={t("inactive")}
                />
              ),
            },
            {
              key: "action",
              header: "",
              className: ACTION_CELL,
              render: (d) => (
                <button
                  type="button"
                  className="executive-detail-table-row-action"
                  aria-label={t("viewDeductionDetails")}
                  onClick={() => setSelected(d)}
                >
                  <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
                </button>
              ),
            },
          ]}
          rows={deductions}
          getRowKey={(d) => d.deductionId}
        />
      </DetailTableAccordion>
      <DeductionDetailSidesheet
        deduction={selected}
        open={selected != null}
        onClose={() => setSelected(null)}
        locale={locale}
        onNavigateTab={onNavigateTab}
      />
    </>
  );
}