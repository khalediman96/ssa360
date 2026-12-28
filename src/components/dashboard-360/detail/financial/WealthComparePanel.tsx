"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { WealthThresholdTrendChart } from "@/components/dashboard-360/charts/WealthThresholdTrendChart";
import {
  WealthSegmentSelectList,
  type WealthSegmentChip,
} from "@/components/dashboard-360/detail/financial/WealthSegmentSelectList";
import type {
  WealthCategoryComposition,
  WealthCategoryId,
} from "@/lib/360/wealth-category-composition";
import { formatAed } from "@/lib/utils/formatters";

function segmentStatusClass(id: WealthCategoryId): string {
  switch (id) {
    case "property":
      return "executive-payment-timeline__status--scheduled";
    case "vehicle":
      return "executive-payment-timeline__status--paid";
    case "commercial":
      return "executive-payment-timeline__status--pending";
    case "savings":
      return "executive-payment-timeline__status--pending";
    case "stock":
      return "executive-payment-timeline__status--hold";
    default:
      return "executive-payment-timeline__status--paid";
  }
}

function buildChips(
  composition: WealthCategoryComposition[],
  t: ReturnType<typeof useTranslations<"detail.financial">>,
): WealthSegmentChip[] {
  const label = (id: WealthCategoryId) => {
    switch (id) {
      case "property":
        return t("properties");
      case "vehicle":
        return t("vehicles");
      case "savings":
        return t("savings");
      case "stock":
        return t("stocks");
      case "commercial":
        return t("commercialLicense");
      default:
        return id;
    }
  };

  return composition.map((row) => {
    const isCount =
      row.id === "property" ||
      row.id === "vehicle" ||
      row.id === "commercial";
    return {
      id: row.id,
      title: label(row.id),
      subtitle: "",
      displayMode: isCount ? "count" : "money",
      count: isCount ? Math.max(0, row.count ?? 0) : undefined,
      amount: row.amount,
      statusClass: segmentStatusClass(row.id),
    };
  });
}

export function WealthComparePanel({
  totalWealth,
  wealthThreshold,
  composition,
  showComposition,
}: {
  totalWealth: number;
  wealthThreshold: number;
  composition: WealthCategoryComposition[];
  showComposition: boolean;
}) {
  const t = useTranslations("detail.financial");

  const chips = useMemo(
    () => (showComposition ? buildChips(composition, t) : []),
    [composition, showComposition, t],
  );

  const [selectedId, setSelectedId] = useState<string | undefined>(
    () => chips[0]?.id,
  );

  useEffect(() => {
    if (!chips.length) {
      setSelectedId(undefined);
      return;
    }
    if (!selectedId || !chips.some((c) => c.id === selectedId)) {
      setSelectedId(chips[0]?.id);
    }
  }, [chips, selectedId]);

  const withinLimit = totalWealth <= wealthThreshold;
  const gap =
    wealthThreshold > totalWealth
      ? wealthThreshold - totalWealth
      : totalWealth - wealthThreshold;

  return (
    <div className="executive-payment-panel">
      <WealthThresholdTrendChart
        assessedWealth={totalWealth}
        assessedLabel={t("combinedWealth")}
        wealthThreshold={wealthThreshold}
      />
      <p className="wealth-compare-panel__gap" role="status">
        {withinLimit
          ? t("chartGapBelowWealthThreshold", { amount: formatAed(gap) })
          : t("chartGapAboveWealthThreshold", { amount: formatAed(gap) })}
      </p>
      {showComposition && chips.length ? (
        <WealthSegmentSelectList
          segments={chips}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      ) : null}
    </div>
  );
}