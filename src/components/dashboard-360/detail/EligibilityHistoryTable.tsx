"use client";

import { useLocale } from "next-intl";
import type { EligibilityAssessmentHistoryItem } from "@/types/360.types";
import { DetailDataTable } from "@/components/dashboard-360/detail/DetailDataTable";
import { DetailTableAccordion } from "@/components/dashboard-360/detail/DetailTableAccordion";
import { MemberTableChip } from "@/components/dashboard-360/detail/MemberTableChip";
import { TableTruncate } from "@/components/dashboard-360/detail/TableTruncate";
import { eligibilityHistoryStatusTone } from "@/lib/360/eligibility-history-status";
import { pickLocalized } from "@/lib/utils/localized";

const TRUNCATE_CELL = "executive-detail-table__cell--truncate";

export function EligibilityHistoryTable({
  rows,
  title,
}: {
  rows: EligibilityAssessmentHistoryItem[];
  title: string;
}) {
  const locale = useLocale();

  return (
    <DetailTableAccordion title={title}>
      <DetailDataTable
        compact
        tableClassName="executive-detail-table--truncate executive-detail-table--eligibility-history"
        columns={[
          {
            key: "date",
            header: locale === "ar" ? "التاريخ" : "Date",
            className: "executive-detail-table__cell--date",
            render: (r) => (
              <span className="tabular-nums whitespace-nowrap">{r.assessmentDate}</span>
            ),
          },
          {
            key: "ver",
            header: locale === "ar" ? "الإصدار" : "Version",
            className: `executive-detail-table__cell--version ${TRUNCATE_CELL}`,
            render: (r) => {
              const v = r.assessmentVersion?.trim() || "ELG-v3.2";
              return <TableTruncate title={v}>{v}</TableTruncate>;
            },
          },
          {
            key: "outcome",
            header: locale === "ar" ? "النتيجة" : "Outcome",
            className: TRUNCATE_CELL,
            render: (r) => {
              const text = pickLocalized(r.outcome, locale);
              return <TableTruncate title={text}>{text}</TableTruncate>;
            },
          },
          {
            key: "line",
            header: locale === "ar" ? "خط الدعم" : "Support line",
            className: TRUNCATE_CELL,
            render: (r) => {
              const text = pickLocalized(r.supportLine, locale);
              return <TableTruncate title={text}>{text}</TableTruncate>;
            },
          },
          {
            key: "status",
            header: locale === "ar" ? "الحالة" : "Status",
            className: "executive-detail-table__cell--status",
            render: (r) => (
              <MemberTableChip tone={eligibilityHistoryStatusTone(r.status)}>
                {r.status}
              </MemberTableChip>
            ),
          },
        ]}
        rows={rows}
        getRowKey={(r) => r.id}
      />
    </DetailTableAccordion>
  );
}