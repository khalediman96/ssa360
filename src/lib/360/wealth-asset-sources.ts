import type { WealthAssetItem } from "@/types/360.types";

export const WEALTH_ASSET_SOURCE_AD_POLICE = "AD Police";
export const WEALTH_ASSET_SOURCE_MUNICIPALITY = "Department of Municipality";

export function defaultSourceForWealthAssetType(
  assetType: WealthAssetItem["assetType"],
): string {
  switch (assetType) {
    case "Property":
    case "Vehicle":
      return WEALTH_ASSET_SOURCE_AD_POLICE;
    case "License":
      return WEALTH_ASSET_SOURCE_MUNICIPALITY;
    default:
      return "";
  }
}

export function resolveWealthAssetSource(
  asset: Pick<WealthAssetItem, "assetType" | "sourceSystem">,
  fallback = "",
): string {
  const raw = (asset.sourceSystem ?? "").trim();
  if (raw && raw !== "—") return raw;
  const typed = defaultSourceForWealthAssetType(asset.assetType);
  if (typed) return typed;
  return fallback.trim() || "—";
}