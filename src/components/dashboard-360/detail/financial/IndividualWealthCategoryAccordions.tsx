"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { LocalizedText, WealthAssetItem, WealthSummary } from "@/types/360.types";
import { DetailTableAccordion } from "@/components/dashboard-360/detail/DetailTableAccordion";
import { DetailTableAccordionStack } from "@/components/dashboard-360/detail/DetailTableAccordion";
import { DetailDataTable } from "@/components/dashboard-360/detail/DetailDataTable";
import { wealthAssetTableColumns } from "@/components/dashboard-360/detail/financial/wealthAssetTableColumns";
import {
  defaultSourceForWealthAssetType,
  resolveWealthAssetSource,
} from "@/lib/360/wealth-asset-sources";

const WEALTH_TABLE_TYPES_EXCL_LICENSE: WealthAssetItem["assetType"][] = [
  "Property",
  "Vehicle",
  "Savings",
  "Stock",
];

function summaryDetailRows(
  assetType: "Property" | "Vehicle",
  wealth: WealthSummary,
): WealthAssetItem[] {
  const details =
    assetType === "Property"
      ? wealth.totalProperties.details
      : wealth.totalVehicles.details;
  const rollUpTotal =
    assetType === "Property"
      ? Math.max(0, wealth.totalProperties.estimatedValue ?? 0)
      : Math.max(0, wealth.totalVehicles.estimatedValue ?? 0);
  const perRowValue =
    details.length <= 1
      ? rollUpTotal
      : Math.round(rollUpTotal / details.length);

  return details.map((description, index) => ({
    assetId: `${assetType}-summary-${index}`,
    assetType,
    description,
    estimatedValue: perRowValue,
    thresholdExceeded: false,
    sourceSystem: defaultSourceForWealthAssetType(assetType),
  }));
}

function rollupRow(
  assetType: WealthAssetItem["assetType"],
  description: LocalizedText,
  amount: number,
  sourceSystem: string,
): WealthAssetItem {
  return {
    assetId: `${assetType}-rollup`,
    assetType,
    description,
    estimatedValue: amount,
    thresholdExceeded: false,
    sourceSystem,
  };
}

function placeholderCommercialLicenses(count: number): WealthAssetItem[] {
  return Array.from({ length: count }, (_, index) => ({
    assetId: `License-placeholder-${index}`,
    assetType: "License" as const,
    description: {
      en: `Commercial license record ${index + 1}`,
      ar: `سجل رخصة تجارية ${index + 1}`,
    },
    estimatedValue: 0,
    thresholdExceeded: false,
    sourceSystem: defaultSourceForWealthAssetType("License"),
  }));
}

function buildCommercialLicenseRows(
  wealth: WealthSummary,
  licenseAssets: WealthAssetItem[],
): WealthAssetItem[] {
  if (licenseAssets.length > 0) {
    return licenseAssets.map((row) => ({
      ...row,
      sourceSystem: resolveWealthAssetSource(row),
    }));
  }
  if (wealth.totalBusinessLicenses.details.length > 0) {
    return wealth.totalBusinessLicenses.details.map((description, index) => ({
      assetId: `License-summary-${index}`,
      assetType: "License" as const,
      description,
      estimatedValue: 0,
      thresholdExceeded: false,
      sourceSystem: defaultSourceForWealthAssetType("License"),
    }));
  }
  if (wealth.totalBusinessLicenses.count > 0) {
    return placeholderCommercialLicenses(wealth.totalBusinessLicenses.count);
  }
  return [];
}

/** Per-category accordions with the same asset table pattern as the household register. */
export function IndividualWealthCategoryAccordions({
  wealth,
  wealthAssets,
  locale,
}: {
  wealth: WealthSummary;
  wealthAssets?: WealthAssetItem[];
  locale: string;
}): ReactNode {
  const t = useTranslations("detail.financial");
  const assetsByType = (type: WealthAssetItem["assetType"]) =>
    wealthAssets?.filter((a) => a.assetType === type) ?? [];

  const columns = wealthAssetTableColumns({
    locale,
    dataSourceLabel: t("dataSource"),
    showOwner: Boolean(wealthAssets?.some((a) => a.ownerMember)),
  });

  const renderAccordion = (
    assetType: WealthAssetItem["assetType"],
    title: string,
    rows: WealthAssetItem[],
  ) => (
    <DetailTableAccordion key={assetType} title={title}>
      <DetailDataTable
        compact
        columns={columns}
        rows={rows}
        getRowKey={(a) => a.assetId}
      />
    </DetailTableAccordion>
  );

  const panels: ReactNode[] = WEALTH_TABLE_TYPES_EXCL_LICENSE.map((assetType) => {
    const assets = assetsByType(assetType);
    const summaryDetails =
      assetType === "Property"
        ? wealth.totalProperties.details
        : assetType === "Vehicle"
          ? wealth.totalVehicles.details
          : [];

    const titleKey =
      assetType === "Property"
        ? t("properties")
        : assetType === "Vehicle"
          ? t("vehicles")
          : assetType === "Savings"
            ? t("savings")
            : t("stocks");

    let rows: WealthAssetItem[] = assets.map((row) => ({
      ...row,
      sourceSystem: resolveWealthAssetSource(row, wealth.provenance.sourceSystem),
    }));

    if (rows.length === 0 && summaryDetails.length > 0) {
      if (assetType === "Property" || assetType === "Vehicle") {
        rows = summaryDetailRows(assetType, wealth);
      }
    }

    if (assetType === "Savings" && wealth.totalSavings > 0 && rows.length === 0) {
      rows = [
        rollupRow(
          "Savings",
          {
            en: "Verified savings total",
            ar: "إجمالي الادخار الموثق",
          },
          wealth.totalSavings,
          wealth.provenance.sourceSystem,
        ),
      ];
    }

    if (
      assetType === "Stock" &&
      wealth.totalStocksInvestments > 0 &&
      rows.length === 0
    ) {
      rows = [
        rollupRow(
          "Stock",
          {
            en: "Investments total",
            ar: "إجمالي الاستثمارات",
          },
          wealth.totalStocksInvestments,
          wealth.provenance.sourceSystem,
        ),
      ];
    }

    if (rows.length === 0) {
      return null;
    }

    return renderAccordion(assetType, titleKey, rows);
  }).filter(Boolean);

  const commercialRows = buildCommercialLicenseRows(
    wealth,
    assetsByType("License"),
  );
  if (commercialRows.length > 0) {
    panels.push(
      renderAccordion("License", t("commercialLicense"), commercialRows),
    );
  }

  if (!panels.length) {
    return null;
  }

  return <DetailTableAccordionStack>{panels}</DetailTableAccordionStack>;
}