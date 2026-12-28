"use client";

import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";
import { IndividualViewContainer } from "@/components/dashboard-360/IndividualViewContainer";
import { HouseholdViewContainer } from "@/components/dashboard-360/HouseholdViewContainer";
import { DetailPanelShell } from "@/components/dashboard-360/detail/DetailPanelShell";
import { Tab1ExecutiveOverview } from "@/components/dashboard-360/tabs/Tab1ExecutiveOverview";
import { Tab7Payments } from "@/components/dashboard-360/tabs/Tab7Payments";
import type { Search360Result } from "@/types/360.types";

export function ReportTabPreview({
  tabId,
  result,
}: {
  tabId: TabId;
  result: Search360Result;
}) {
  if (result.view === "individual") {
    const data = result.payload;
    if (tabId === "overview") {
      return (
        <DetailPanelShell>
          <div className="create-report-tab-preview">
            <Tab1ExecutiveOverview
              data={data}
              variant="individual"
              layout="stacked"
            />
          </div>
        </DetailPanelShell>
      );
    }
    if (tabId === "payments") {
      return (
        <DetailPanelShell>
          <Tab7Payments data={data} layout="stacked" />
        </DetailPanelShell>
      );
    }
    return (
      <DetailPanelShell>
        <IndividualViewContainer
          data={data}
          layout="stacked"
          stackedTab={tabId}
          hideChrome
        />
      </DetailPanelShell>
    );
  }

  const data = result.payload;
  if (tabId === "overview") {
    return (
        <DetailPanelShell>
        <div className="create-report-tab-preview">
          <Tab1ExecutiveOverview
            data={data}
            variant="household"
            layout="stacked"
          />
        </div>
      </DetailPanelShell>
    );
  }

  return (
    <DetailPanelShell>
      <HouseholdViewContainer
        data={data}
        layout="stacked"
        stackedTab={tabId}
        hideChrome
      />
    </DetailPanelShell>
  );
}