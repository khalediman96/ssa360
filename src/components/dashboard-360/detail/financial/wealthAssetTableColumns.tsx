import type { WealthAssetItem } from "@/types/360.types";
import type { DetailColumn } from "@/components/dashboard-360/detail/DetailDataTable";
import { resolveWealthAssetSource } from "@/lib/360/wealth-asset-sources";
import { formatAed } from "@/lib/utils/formatters";
import { pickLocalized } from "@/lib/utils/localized";

export function wealthAssetTableColumns({
  locale,
  dataSourceLabel,
  ownerMemberLabel,
  showOwner,
  showType,
}: {
  locale: string;
  dataSourceLabel: string;
  ownerMemberLabel?: string;
  showOwner?: boolean;
  showType?: boolean;
}): DetailColumn<WealthAssetItem>[] {
  const cols: DetailColumn<WealthAssetItem>[] = [];

  if (showType) {
    cols.push({
      key: "type",
      header: locale === "ar" ? "النوع" : "Type",
      render: (a) => a.assetType,
    });
  }

  cols.push(
    {
      key: "desc",
      header: locale === "ar" ? "الوصف" : "Description",
      render: (a) => pickLocalized(a.description, locale),
    },
    ...(showOwner
      ? [
          {
            key: "owner",
            header:
              ownerMemberLabel ??
              (locale === "ar" ? "مالك الأصل" : "Owner member"),
            render: (a: WealthAssetItem) =>
              a.ownerMember ? pickLocalized(a.ownerMember, locale) : "—",
          } satisfies DetailColumn<WealthAssetItem>,
        ]
      : []),
    {
      key: "val",
      header: locale === "ar" ? "القيمة / العدد" : "Value / count",
      render: (a) => {
        if (a.assetType === "License") {
          return "1";
        }
        if (
          (a.assetType === "Property" || a.assetType === "Vehicle") &&
          a.estimatedValue === 0
        ) {
          return locale === "ar" ? "معفى" : "Exempt";
        }
        return formatAed(a.estimatedValue);
      },
    },
    {
      key: "src",
      header: dataSourceLabel,
      render: (a) => resolveWealthAssetSource(a),
    },
  );

  return cols;
}