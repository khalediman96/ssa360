"use client";

import { useTranslations } from "next-intl";
import type { Household360Record } from "@/types/360.types";
import { DetailTableAccordion } from "@/components/dashboard-360/detail/DetailTableAccordion";
import { KvListColumns } from "@/components/dashboard-360/detail/KvList";
import { formatAed } from "@/lib/utils/formatters";
import { pickLocalized } from "@/lib/utils/localized";

export function HouseholdWealthTotalsCard({
  householdWealth,
  locale,
  /** When true, headline KPIs are shown elsewhere (e.g. summary tiles). */
  breakdownOnly = false,
}: {
  householdWealth: NonNullable<Household360Record["householdWealth"]>;
  locale: string;
  breakdownOnly?: boolean;
}) {
  const t = useTranslations("detail.financial");

  const headlineItems = breakdownOnly
    ? []
    : [
        {
          label: t("combinedWealth"),
          value: formatAed(householdWealth.totalCombinedWealth),
        },
        {
          label: t("wealthThreshold"),
          value:
            householdWealth.wealthThreshold != null
              ? formatAed(householdWealth.wealthThreshold)
              : "—",
        },
        {
          label: t("thresholdExceeded"),
          value: householdWealth.thresholdExceeded ? t("yes") : t("no"),
        },
      ];

  const items = [
    ...headlineItems,
    ...(householdWealth.assessmentStatus
      ? [
          {
            label: t("assessmentStatus"),
            value: pickLocalized(householdWealth.assessmentStatus, locale),
          },
        ]
      : []),
    {
      label: t("properties"),
      value: String(householdWealth.totalProperties),
    },
    {
      label: t("licenses"),
      value: String(householdWealth.totalBusinessLicenses),
    },
    {
      label: t("vehicles"),
      value: String(householdWealth.totalVehicles),
    },
    {
      label: t("savings"),
      value: formatAed(householdWealth.totalSavings),
    },
    {
      label: t("stocks"),
      value: formatAed(householdWealth.totalStocks),
    },
  ];

  const title = t("wealthTitle");

  return (
    <DetailTableAccordion title={title}>
      <KvListColumns items={items} columns={2} />
    </DetailTableAccordion>
  );
}