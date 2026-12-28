"use client";

import { useTranslations } from "next-intl";
import type { CocRecord } from "@/types/360.types";
import { DetailDataTable } from "@/components/dashboard-360/detail/DetailDataTable";
import { DetailTableAccordion } from "@/components/dashboard-360/detail/DetailTableAccordion";
import { formatCocDisplayDate } from "@/lib/coc/coc-display";
import {
  cocBenefitAfterDisplay,
  cocBenefitBeforeDisplay,
  cocBenefitDiffDisplay,
  cocEffectiveTableDisplay,
} from "@/lib/coc/coc-summary-cells";
import {
  cocAffectedMembersSummary,
  cocStatusTone,
  cocStatusLabel,
  cocTypeSummary,
} from "@/lib/coc/coc-status-display";
import { wrapAedDisplay } from "@/components/ui/AedDisplay";
import { cn } from "@/lib/utils/cn";

function diffIsNegative(diff: string): boolean {
  return diff.startsWith("-") || diff.includes("−");
}

function diffIsPending(diff: string, locale: string): boolean {
  const pending = locale === "ar" ? "قيد الانتظار" : "Pending";
  return diff === pending;
}

export function CocHistorySummaryTable({
  cocs,
  locale,
  onSelect,
}: {
  cocs: CocRecord[];
  locale: string;
  onSelect: (cocNumber: string) => void;
}) {
  const t = useTranslations("detail.coc");

  const sorted = [...cocs].sort((a, b) => {
    const parse = (d: string) => {
      const m = d.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (!m) return 0;
      return new Date(+m[3], +m[2] - 1, +m[1]).getTime();
    };
    return parse(b.submittedDate) - parse(a.submittedDate);
  });

  return (
    <DetailTableAccordion title={t("summaryTitle")} defaultOpen>
      <DetailDataTable
        horizontalOverflow="chevron"
        horizontalScrollStepPx={280}
        tableClassName="executive-detail-table--coc-history"
        columns={[
          {
            key: "number",
            header: t("colNumber"),
            className:
              "executive-detail-table__cell--coc-id executive-detail-table__cell--member-sticky",
            render: (c) => (
              <span className="font-semibold tabular-nums">{c.cocNumber}</span>
            ),
          },
          {
            key: "type",
            header: t("colType"),
            render: (c) => cocTypeSummary(c, locale),
          },
          {
            key: "members",
            header: t("colMembers"),
            render: (c) => cocAffectedMembersSummary(c, locale),
          },
          {
            key: "submitted",
            header: t("colSubmitted"),
            className: "tabular-nums",
            render: (c) => formatCocDisplayDate(c.submittedDate, locale),
          },
          {
            key: "status",
            header: t("colStatus"),
            render: (c) => (
              <span
                className={cn(
                  "executive-coc-status",
                  `executive-coc-status--${cocStatusTone(c.currentStatus)}`,
                )}
              >
                {cocStatusLabel(c, locale)}
              </span>
            ),
          },
          {
            key: "approvedOn",
            header: t("colApprovedOn"),
            className:
              "executive-detail-table__cell--date tabular-nums whitespace-nowrap",
            render: (c) => {
              if (c.currentStatus !== "Approved" || !c.decisionDate?.trim()) {
                return "—";
              }
              return formatCocDisplayDate(c.decisionDate, locale);
            },
          },
          {
            key: "effective",
            header: t("colEffective"),
            className: "tabular-nums",
            render: (c) => {
              const display = cocEffectiveTableDisplay(c);
              if (display === "—") return "—";
              return formatCocDisplayDate(display, locale);
            },
          },
          {
            key: "before",
            header: t("colBenefitBefore"),
            className: "tabular-nums text-end",
            render: (c) => wrapAedDisplay(cocBenefitBeforeDisplay(c)),
          },
          {
            key: "after",
            header: t("colBenefitAfter"),
            className: "tabular-nums text-end",
            render: (c) => wrapAedDisplay(cocBenefitAfterDisplay(c)),
          },
          {
            key: "diff",
            header: t("colDifference"),
            className: "tabular-nums text-end",
            render: (c) => {
              const diff = cocBenefitDiffDisplay(c, locale);
              if (diffIsPending(diff, locale)) {
                return (
                  <span className="executive-coc-status executive-coc-status--pending">
                    {diff}
                  </span>
                );
              }
              return (
                <span
                  className={cn(
                    diffIsNegative(diff) &&
                      "executive-coc-impact__delta--negative font-semibold",
                    diff.startsWith("+") &&
                      "executive-coc-impact__delta--positive-neutral font-semibold",
                  )}
                >
                  {wrapAedDisplay(diff)}
                </span>
              );
            },
          },
        ]}
        rows={sorted}
        getRowKey={(c) => c.cocNumber}
        pageSize={8}
        onRowClick={(c) => onSelect(c.cocNumber)}
      />
    </DetailTableAccordion>
  );
}