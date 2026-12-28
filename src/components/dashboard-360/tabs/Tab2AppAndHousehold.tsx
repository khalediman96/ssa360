"use client";

import type { Household360Record, Individual360Record } from "@/types/360.types";
import type { DetailLinedTabsLayout } from "@/components/dashboard-360/detail/DetailLinedTabs";
import { Tab2AppHouseholdHousehold } from "./Tab2AppHouseholdHousehold";
import { Tab2AppHouseholdIndividual } from "./Tab2AppHouseholdIndividual";

export function Tab2AppAndHousehold({
  data,
  variant,
  detailSubTab,
  onDetailSubTabHandled,
  layout = "tabbed",
}: {
  data: Individual360Record | Household360Record;
  variant: "individual" | "household";
  detailSubTab?: string;
  onDetailSubTabHandled?: () => void;
  layout?: DetailLinedTabsLayout;
}) {
  if (variant === "individual") {
    return (
      <Tab2AppHouseholdIndividual
        data={data as Individual360Record}
        detailSubTab={detailSubTab}
        onDetailSubTabHandled={onDetailSubTabHandled}
        layout={layout}
      />
    );
  }
  return (
    <Tab2AppHouseholdHousehold
      data={data as Household360Record}
      detailSubTab={detailSubTab}
      onDetailSubTabHandled={onDetailSubTabHandled}
      layout={layout}
    />
  );
}