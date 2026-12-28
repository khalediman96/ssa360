"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { householdSurnameFromFullName } from "@/lib/orbit/subject-strip";
import type { Household360Record } from "@/types/360.types";
import { pickLocalized } from "@/lib/utils/localized";
import { ExecutiveKpiStrip } from "./ExecutiveKpiStrip";
import { ExecutiveSummaryBanner } from "./ExecutiveSummaryBanner";
import { DashboardTabsNav, type TabId } from "./DashboardTabsNav";
import type { DetailLinedTabsLayout } from "@/components/dashboard-360/detail/DetailLinedTabs";
import { Tab1ExecutiveOverview } from "./tabs/Tab1ExecutiveOverview";
import { Tab2AppAndHousehold } from "./tabs/Tab2AppAndHousehold";
import { Tab3Financials } from "./tabs/Tab3Financials";
import { Tab4Empowerment } from "./tabs/Tab4Empowerment";
import { Tab5CasesCompliance } from "./tabs/Tab5CasesCompliance";
import { Tab6FullTimeline } from "./tabs/Tab6FullTimeline";
import { Tab7Payments } from "./tabs/Tab7Payments";
import { Tab8HomeVisits } from "./tabs/Tab8HomeVisits";
import { appendSectionAccess } from "@/lib/audit/client-audit";
import { useDemoSession } from "@/providers/DemoSessionProvider";

export function HouseholdViewContainer({
  data,
  activeTab: activeTabProp,
  onTabChange: onTabChangeProp,
  onNavigateTab,
  detailSubTab,
  onDetailSubTabHandled,
  hideChrome = false,
  layout = "tabbed",
  stackedTab,
}: {
  data: Household360Record;
  activeTab?: TabId;
  onTabChange?: (tab: TabId) => void;
  onNavigateTab?: (tab: TabId, subTab?: string) => void;
  detailSubTab?: string;
  onDetailSubTabHandled?: () => void;
  hideChrome?: boolean;
  layout?: DetailLinedTabsLayout;
  stackedTab?: TabId;
}) {
  const [internalTab, setInternalTab] = useState<TabId>("overview");
  const tab = activeTabProp ?? internalTab;
  const locale = useLocale();
  const tOrbit = useTranslations("orbit");
  const { role, pushAudit } = useDemoSession();

  const onTabChange = (next: TabId) => {
    if (onTabChangeProp) onTabChangeProp(next);
    else setInternalTab(next);
    if (!role) return;
    pushAudit(
      appendSectionAccess(
        {
          action: "tab_view",
          actorRole: role,
          detail: `Tab: ${next}`,
        },
        `tab:${next}`,
      ),
    );
  };

  if (layout === "stacked" && stackedTab) {
    return (
      <TabPanel
        tab={stackedTab}
        data={data}
        onNavigateTab={onNavigateTab}
        detailSubTab={detailSubTab}
        onDetailSubTabHandled={onDetailSubTabHandled}
        layout="stacked"
      />
    );
  }

  return (
    <div className="space-y-6">
      {!hideChrome ? (
        <>
          <ExecutiveKpiStrip
            record={data}
            variant="household"
            locale={locale}
          />
          <ExecutiveSummaryBanner
            headline={data.applicationNumber}
            subline={tOrbit("householdSurnameLabel", {
              surname: householdSurnameFromFullName(
                pickLocalized(data.hohName, locale),
              ),
            })}
          />
          <DashboardTabsNav
            active={tab}
            onChange={onTabChange}
          />
        </>
      ) : null}
      <div
        key={tab}
        data-executive-tab-content
        className="executive-tab-content-transition"
      >
        <TabPanel
          tab={tab}
          data={data}
          onNavigateTab={onNavigateTab}
          detailSubTab={detailSubTab}
          onDetailSubTabHandled={onDetailSubTabHandled}
          layout="tabbed"
        />
      </div>
    </div>
  );
}

function TabPanel({
  tab,
  data,
  onNavigateTab,
  detailSubTab,
  onDetailSubTabHandled,
  layout = "tabbed",
}: {
  tab: TabId;
  data: Household360Record;
  onNavigateTab?: (tab: TabId, subTab?: string) => void;
  detailSubTab?: string;
  onDetailSubTabHandled?: () => void;
  layout?: DetailLinedTabsLayout;
}) {
  const subProps = {
    detailSubTab,
    onDetailSubTabHandled,
    onNavigateTab,
    layout,
  };
  switch (tab) {
    case "overview":
      return (
        <Tab1ExecutiveOverview data={data} variant="household" layout={layout} />
      );
    case "appHousehold":
      return (
        <Tab2AppAndHousehold data={data} variant="household" {...subProps} />
      );
    case "financials":
      return (
        <Tab3Financials data={data} variant="household" {...subProps} />
      );
    case "payments":
      return <Tab7Payments data={data} {...subProps} />;
    case "visits":
      return <Tab8HomeVisits data={data} {...subProps} />;
    case "empowerment":
      return <Tab4Empowerment data={data} variant="household" {...subProps} />;
    case "casesCompliance":
      return (
        <Tab5CasesCompliance data={data} variant="household" {...subProps} />
      );
    case "timeline":
      return (
        <Tab6FullTimeline data={data} variant="household" {...subProps} />
      );
    default:
      return null;
  }
}