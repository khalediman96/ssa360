"use client";

import { useLocale, useTranslations } from "next-intl";
import type { ManagementAlert } from "@/types/360.types";
import { DetailDataTable } from "@/components/dashboard-360/detail/DetailDataTable";
import { DetailTableAccordion } from "@/components/dashboard-360/detail/DetailTableAccordion";
import { pickLocalized } from "@/lib/utils/localized";
import { ManagementSeverityChip } from "@/components/dashboard-360/detail/ManagementSeverityChip";

export function ManagementAttentionPanel({
  alerts,
  showPersonColumn = false,
}: {
  alerts: ManagementAlert[];
  showPersonColumn?: boolean;
}) {
  const locale = useLocale();
  const tDetail = useTranslations("detail");
  const severityColumn = {
    key: "sev",
    header: locale === "ar" ? "الأولوية" : "Severity",
    render: (a: ManagementAlert) => (
      <ManagementSeverityChip severity={a.severity} locale={locale} />
    ),
  };

  const columns = showPersonColumn
    ? [
        {
          key: "person",
          header: locale === "ar" ? "الفرد" : "Person",
          render: (a: ManagementAlert) => pickLocalized(a.personName, locale),
        },
        {
          key: "title",
          header: locale === "ar" ? "العنوان" : "Title",
          render: (a: ManagementAlert) => pickLocalized(a.title, locale),
        },
        {
          key: "date",
          header: locale === "ar" ? "التاريخ" : "Date",
          render: (a: ManagementAlert) => a.date,
        },
        severityColumn,
      ]
    : [
        {
          key: "title",
          header: locale === "ar" ? "العنوان" : "Title",
          render: (a: ManagementAlert) => pickLocalized(a.title, locale),
        },
        {
          key: "date",
          header: locale === "ar" ? "التاريخ" : "Date",
          render: (a: ManagementAlert) => a.date,
        },
        {
          key: "status",
          header: locale === "ar" ? "الحالة" : "Status",
          render: (a: ManagementAlert) => pickLocalized(a.status, locale),
        },
        severityColumn,
      ];

  return (
    <DetailTableAccordion title={tDetail("subTabs.managementAttention")}>
      <DetailDataTable
        columns={columns}
        rows={alerts}
        getRowKey={(a) => a.id}
        pageSize={8}
      />
    </DetailTableAccordion>
  );
}