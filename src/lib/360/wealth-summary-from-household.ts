import type {
  Household360Record,
  WealthAssetItem,
  WealthSummary,
} from "@/types/360.types";

export function wealthSummaryFromHousehold(
  householdWealth: NonNullable<Household360Record["householdWealth"]>,
  wealthAssets?: WealthAssetItem[],
): WealthSummary {
  const propertyDetails =
    wealthAssets
      ?.filter((a) => a.assetType === "Property")
      .map((a) => a.description) ?? [];
  const vehicleDetails =
    wealthAssets
      ?.filter((a) => a.assetType === "Vehicle")
      .map((a) => a.description) ?? [];
  const licenseDetails =
    wealthAssets
      ?.filter((a) => a.assetType === "License")
      .map((a) => a.description) ?? [];

  return {
    totalProperties: {
      count: householdWealth.totalProperties,
      details: propertyDetails,
    },
    totalBusinessLicenses: {
      count: householdWealth.totalBusinessLicenses,
      details: licenseDetails,
    },
    totalVehicles: {
      count: householdWealth.totalVehicles,
      details: vehicleDetails,
    },
    totalSavings: householdWealth.totalSavings,
    totalStocksInvestments: householdWealth.totalStocks,
    totalWealthValue: householdWealth.totalCombinedWealth,
    wealthThreshold: householdWealth.wealthThreshold ?? 0,
    thresholdExceeded: householdWealth.thresholdExceeded,
    assessmentStatus: householdWealth.assessmentStatus ?? {
      en: "—",
      ar: "—",
    },
    lastAssessmentDate: "—",
    provenance: {
      sourceSystem: "ICP / financial institutions",
      lastVerifiedAt: "—",
      lastUpdatedAt: "—",
    },
  };
}