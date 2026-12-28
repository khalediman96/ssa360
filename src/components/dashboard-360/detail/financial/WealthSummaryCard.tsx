"use client";

import { useTranslations } from "next-intl";
import type { WealthAssetItem, WealthSummary } from "@/types/360.types";
import { SectionCard } from "@/components/dashboard-360/detail/SectionCard";
import { KvListColumns } from "@/components/dashboard-360/detail/KvList";
import {
  DetailTableAccordion,
  DetailTableAccordionStack,
} from "@/components/dashboard-360/detail/DetailTableAccordion";
import { DataProvenanceTag } from "@/components/ui/DataProvenanceTag";
import { formatAed } from "@/lib/utils/formatters";
import { pickLocalized } from "@/lib/utils/localized";
import { SummaryStatTiles } from "@/components/dashboard-360/detail/SummaryStatTiles";
import { WealthComparePanel } from "@/components/dashboard-360/detail/financial/WealthComparePanel";
import { wealthCompositionFromSummary } from "@/lib/360/wealth-category-composition";
import { IndividualWealthCategoryAccordions } from "@/components/dashboard-360/detail/financial/IndividualWealthCategoryAccordions";

export function WealthSummaryCard({
  wealth,
  wealthAssets,
  locale,
  canView,
  canViewDrillDown,
  restrictedLabel,
  drillDownRestrictedLabel,
  provenanceLabel,
}: {
  wealth: WealthSummary;
  wealthAssets?: WealthAssetItem[];
  locale: string;
  canView: boolean;
  canViewDrillDown: boolean;
  restrictedLabel: string;
  drillDownRestrictedLabel: string;
  provenanceLabel: string;
}) {
  const t = useTranslations("detail.financial");

  if (!canView) {
    return <p className="text-sm text-[var(--text-muted)]">{restrictedLabel}</p>;
  }

  const breakdownItems = [
    {
      label: t("assessmentStatus"),
      value: pickLocalized(wealth.assessmentStatus, locale),
    },
    { label: t("lastAssessment"), value: wealth.lastAssessmentDate },
    {
      label: t("properties"),
      value: canViewDrillDown
        ? `${wealth.totalProperties.count}${wealth.totalProperties.estimatedValue != null ? ` · ${formatAed(wealth.totalProperties.estimatedValue)}` : ""}`
        : "—",
    },
    {
      label: t("licenses"),
      value: canViewDrillDown
        ? String(wealth.totalBusinessLicenses.count)
        : "—",
    },
    {
      label: t("vehicles"),
      value: canViewDrillDown
        ? `${wealth.totalVehicles.count}${wealth.totalVehicles.estimatedValue != null ? ` · ${formatAed(wealth.totalVehicles.estimatedValue)}` : ""}`
        : "—",
    },
    {
      label: t("savings"),
      value: canViewDrillDown ? formatAed(wealth.totalSavings) : "—",
    },
    {
      label: t("stocks"),
      value: canViewDrillDown
        ? formatAed(wealth.totalStocksInvestments)
        : "—",
    },
  ];

  return (
  <>
      <SummaryStatTiles
        items={[
          {
            label: t("combinedWealth"),
            value: formatAed(wealth.totalWealthValue),
            iconKey: "combinedWealth",
          },
          {
            label: t("wealthThreshold"),
            value: formatAed(wealth.wealthThreshold),
            iconKey: "wealthThreshold",
          },
          {
            label: t("thresholdExceeded"),
            value: wealth.thresholdExceeded ? t("yes") : t("no"),
            iconKey: "thresholdExceeded",
          },
        ]}
      />
      <SectionCard title={t("wealthVsThreshold")}>
        <WealthComparePanel
          totalWealth={wealth.totalWealthValue}
          wealthThreshold={wealth.wealthThreshold}
          composition={wealthCompositionFromSummary(wealth)}
          showComposition={canViewDrillDown}
        />
      </SectionCard>
      <DetailTableAccordionStack>
        <DetailTableAccordion title={t("wealthTitle")}>
          <KvListColumns items={breakdownItems} columns={2} />
          {canViewDrillDown ? (
            <DataProvenanceTag
              provenance={wealth.provenance}
              label={provenanceLabel}
            />
          ) : (
            <p className="mt-3 text-sm text-[var(--text-muted)]">
              {drillDownRestrictedLabel}
            </p>
          )}
        </DetailTableAccordion>
      </DetailTableAccordionStack>
      {canViewDrillDown ? (
        <IndividualWealthCategoryAccordions
          wealth={wealth}
          wealthAssets={wealthAssets}
          locale={locale}
        />
      ) : null}
    </>
  );
}