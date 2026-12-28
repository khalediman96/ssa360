"use client";

import { useTranslations } from "next-intl";
import type { Search360Result } from "@/types/360.types";
import { TAB_IDS, type TabId } from "@/components/dashboard-360/DashboardTabsNav";
import { INDIVIDUAL_TAB_IDS } from "@/lib/360/individual-detail-tabs";
import { DetailPanelShell } from "@/components/dashboard-360/detail/DetailPanelShell";
import { IndividualViewContainer } from "@/components/dashboard-360/IndividualViewContainer";
import { HouseholdViewContainer } from "@/components/dashboard-360/HouseholdViewContainer";

export function Executive360StandardView({
  result,
  onNavigateTab,
}: {
  result: Search360Result;
  onNavigateTab?: (tab: TabId, subTab?: string) => void;
}) {
  const tabIds =
    result.view === "individual" ? INDIVIDUAL_TAB_IDS : TAB_IDS;
  const tTabs = useTranslations(
    result.view === "individual" ? "tabsIndividual" : "tabs",
  );

  return (
    <div className="executive-360-standard-scroll space-y-10">
      {tabIds.map((tabId) => (
        <section
          key={tabId}
          id={`executive-standard-section-${tabId}`}
          className="executive-360-standard-section executive-tab-panel"
        >
          <h2 className="executive-360-standard-section__title">
            {tTabs(tabId)}
          </h2>
          <DetailPanelShell>
            {result.view === "individual" ? (
              <IndividualViewContainer
                data={result.payload}
                layout="stacked"
                stackedTab={tabId}
                onNavigateTab={onNavigateTab}
                hideChrome
              />
            ) : (
              <HouseholdViewContainer
                data={result.payload}
                layout="stacked"
                stackedTab={tabId}
                onNavigateTab={onNavigateTab}
                hideChrome
              />
            )}
          </DetailPanelShell>
        </section>
      ))}
    </div>
  );
}