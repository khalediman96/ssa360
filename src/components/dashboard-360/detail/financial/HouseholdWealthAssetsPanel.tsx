"use client";

import { useTranslations } from "next-intl";
import type { WealthAssetItem } from "@/types/360.types";
import { DetailTableAccordion } from "@/components/dashboard-360/detail/DetailTableAccordion";
import { DetailDataTable } from "@/components/dashboard-360/detail/DetailDataTable";
import { wealthAssetTableColumns } from "@/components/dashboard-360/detail/financial/wealthAssetTableColumns";

export function HouseholdWealthAssetsPanel({
  assets,
  locale,
}: {
  assets: WealthAssetItem[];
  locale: string;
}) {
  const t = useTranslations("detail.financial");

  if (!assets.length) return null;

  return (
    <DetailTableAccordion title={t("assetRegister")}>
      <DetailDataTable
        compact
        columns={wealthAssetTableColumns({
          locale,
          dataSourceLabel: t("dataSource"),
          ownerMemberLabel: t("ownerMember"),
          showType: true,
          showOwner: true,
        })}
        rows={assets}
        getRowKey={(a) => a.assetId}
      />
    </DetailTableAccordion>
  );
}