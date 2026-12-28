import type { Household360Record, WealthSummary } from "@/types/360.types";

export type WealthCategoryId =
  | "property"
  | "vehicle"
  | "savings"
  | "stock"
  | "commercial";

export const WEALTH_CATEGORY_ORDER: readonly WealthCategoryId[] = [
  "property",
  "vehicle",
  "savings",
  "stock",
  "commercial",
];

export type WealthCategoryComposition = {
  id: WealthCategoryId;
  /** Count-based categories (property, vehicle, commercial). */
  count?: number;
  /** Monetary categories (savings, stock). */
  amount: number;
};

export function wealthCompositionFromSummary(
  wealth: WealthSummary,
): WealthCategoryComposition[] {
  return [
    { id: "property", count: wealth.totalProperties.count, amount: 0 },
    { id: "vehicle", count: wealth.totalVehicles.count, amount: 0 },
    { id: "savings", amount: Math.max(0, wealth.totalSavings) },
    { id: "stock", amount: Math.max(0, wealth.totalStocksInvestments) },
    {
      id: "commercial",
      count: wealth.totalBusinessLicenses.count,
      amount: 0,
    },
  ];
}

export function wealthCompositionFromHousehold(
  householdWealth: NonNullable<Household360Record["householdWealth"]>,
): WealthCategoryComposition[] {
  return [
    { id: "property", count: householdWealth.totalProperties, amount: 0 },
    { id: "vehicle", count: householdWealth.totalVehicles, amount: 0 },
    { id: "savings", amount: Math.max(0, householdWealth.totalSavings) },
    { id: "stock", amount: Math.max(0, householdWealth.totalStocks) },
    {
      id: "commercial",
      count: householdWealth.totalBusinessLicenses,
      amount: 0,
    },
  ];
}