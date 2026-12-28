import type { WealthAssetItem, WealthSummary } from "@/types/360.types";

export type WealthSegmentId = "property" | "vehicle" | "savings" | "stock";

export const WEALTH_SEGMENT_IDS: readonly WealthSegmentId[] = [
  "property",
  "vehicle",
  "savings",
  "stock",
];

export type WealthSegment = {
  id: WealthSegmentId;
  value: number;
};

/** Always returns all four monetary categories (zeros included) for charts. */
export function normalizeWealthSegments(
  segments: WealthSegment[],
): WealthSegment[] {
  const map = new Map(segments.map((s) => [s.id, s.value]));
  return WEALTH_SEGMENT_IDS.map((id) => ({
    id,
    value: Math.max(0, map.get(id) ?? 0),
  }));
}

export function wealthSegmentsFromSummary(wealth: WealthSummary): WealthSegment[] {
  return normalizeWealthSegments([
    {
      id: "property",
      value: Math.max(0, wealth.totalProperties.estimatedValue ?? 0),
    },
    {
      id: "vehicle",
      value: Math.max(0, wealth.totalVehicles.estimatedValue ?? 0),
    },
    { id: "savings", value: Math.max(0, wealth.totalSavings) },
    { id: "stock", value: Math.max(0, wealth.totalStocksInvestments) },
  ]);
}

/** Prefer asset register sums; fall back to summary roll-ups. */
export function wealthSegmentsForChart(
  wealth: WealthSummary,
  assets?: WealthAssetItem[],
): WealthSegment[] {
  if (assets?.length) {
    const fromAssets = wealthSegmentsFromAssets(assets);
    if (fromAssets.length) {
      return normalizeWealthSegments(fromAssets);
    }
  }
  return wealthSegmentsFromSummary(wealth);
}

export function wealthSegmentsFromAssets(
  assets: WealthAssetItem[],
): WealthSegment[] {
  const sums: Record<WealthSegmentId, number> = {
    property: 0,
    vehicle: 0,
    savings: 0,
    stock: 0,
  };
  for (const a of assets) {
    const v = Math.max(0, a.estimatedValue);
    if (v <= 0) continue;
    switch (a.assetType) {
      case "Property":
        sums.property += v;
        break;
      case "Vehicle":
        sums.vehicle += v;
        break;
      case "Savings":
        sums.savings += v;
        break;
      case "Stock":
        sums.stock += v;
        break;
      default:
        break;
    }
  }
  return normalizeWealthSegments(
    WEALTH_SEGMENT_IDS.map((id) => ({ id, value: sums[id] })),
  );
}

export function wealthSegmentsFromHouseholdTotals(input: {
  totalSavings: number;
  totalStocks: number;
  totalCombinedWealth: number;
  assets?: WealthAssetItem[];
}): WealthSegment[] {
  if (input.assets?.length) {
    const fromAssets = wealthSegmentsFromAssets(input.assets);
    const summed = fromAssets.reduce((n, s) => n + s.value, 0);
    if (summed > 0) return fromAssets;
  }
  const savings = Math.max(0, input.totalSavings);
  const stock = Math.max(0, input.totalStocks);
  const vehicle = 0;
  const remainder = Math.max(
    0,
    input.totalCombinedWealth - savings - stock - vehicle,
  );
  return normalizeWealthSegments([
    { id: "property", value: remainder },
    { id: "vehicle", value: vehicle },
    { id: "savings", value: savings },
    { id: "stock", value: stock },
  ]);
}