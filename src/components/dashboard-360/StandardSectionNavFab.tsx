"use client";

import {
  TAB_IDS,
  type TabId,
} from "@/components/dashboard-360/DashboardTabsNav";
import { INDIVIDUAL_TAB_IDS } from "@/lib/360/individual-detail-tabs";
import { SectionNavFab } from "@/components/dashboard-360/SectionNavFab";
import { useMemo } from "react";
import { useTranslations } from "next-intl";

export function StandardSectionNavFab({
  view,
  activeTab,
  onNavigateTab,
}: {
  view: "individual" | "household";
  activeTab: TabId;
  onNavigateTab: (tab: TabId, subTab?: string) => void;
}) {
  const tTabs = useTranslations(view === "individual" ? "tabsIndividual" : "tabs");
  const tabIds = view === "individual" ? INDIVIDUAL_TAB_IDS : TAB_IDS;

  const items = useMemo(
    () =>
      tabIds.map((tabId) => ({
        id: tabId,
        label: tTabs(tabId),
        elementId: `executive-standard-section-${tabId}`,
      })),
    [tabIds, tTabs],
  );

  return (
    <SectionNavFab
      items={items}
      activeId={activeTab}
      onNavigate={(id) => onNavigateTab(id as TabId)}
    />
  );
}