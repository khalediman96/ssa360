"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Household360Record, Individual360Record } from "@/types/360.types";
import {
  DetailLinedTabs,
  type DetailLinedTabsLayout,
} from "@/components/dashboard-360/detail/DetailLinedTabs";
import { ExecutiveSummaryIconGrid } from "@/components/dashboard-360/detail/ExecutiveSummaryIconGrid";
import { ManagementAttentionPanel } from "@/components/dashboard-360/detail/ManagementAttentionPanel";
import { IndividualExecutiveOverviewBrief } from "@/components/dashboard-360/detail/IndividualExecutiveOverviewBrief";
import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";
import { buildIndividualExecutiveSummaryItems } from "@/lib/360/individual-executive-summary";
import { buildHouseholdExecutiveSummaryItems } from "@/lib/360/household-executive-summary";
import { mapExecutiveFieldsToGrid } from "@/lib/360/executive-summary-grid";
import { labelForExecutiveSummaryField } from "@/lib/360/executive-summary-field-label";
import { ROLE_PERMISSION_MATRIX } from "@/lib/auth/rbac";
import { useDemoSession } from "@/providers/DemoSessionProvider";

type OverviewSubTab = "summary" | "managementAttention";

export function Tab1ExecutiveOverview({
  data,
  variant,
  layout = "tabbed",
  onNavigateTab,
  previewSlice,
}: {
  data: Individual360Record | Household360Record;
  variant: "individual" | "household";
  layout?: DetailLinedTabsLayout;
  onNavigateTab?: (tab: TabId, subTab?: string) => void;
  /** Render a single overview slice without sub-tab chrome (create-report previews). */
  previewSlice?: OverviewSubTab;
}) {
  const locale = useLocale();
  const tDetail = useTranslations("detail");
  const tFields = useTranslations("detail.fields");
  const tRbac = useTranslations("rbac");
  const tIndividualSummaryValues = useTranslations(
    "detail.individualSummaryValues",
  );
  const { role } = useDemoSession();
  const [subTab, setSubTab] = useState<OverviewSubTab>("summary");

  const overviewTabs = [
    {
      id: "summary",
      label:
        variant === "individual"
          ? tDetail("subTabs.summary")
          : tDetail("subTabs.applicationSummary"),
    },
    {
      id: "managementAttention",
      label: tDetail("subTabs.managementAttention"),
    },
  ];

  if (!role) return null;
  const perms = ROLE_PERMISSION_MATRIX[role];

  const labelForKey = (key: Parameters<typeof labelForExecutiveSummaryField>[1]) =>
    labelForExecutiveSummaryField(tFields, key);

  if (variant === "individual") {
    const ind = data as Individual360Record;
    const items = buildIndividualExecutiveSummaryItems(ind, locale, perms, {
      none: tDetail("none"),
      restricted: tRbac("restrictedPolicy"),
      roleHead: tDetail("roleHeadOfHousehold"),
      roleMember: tDetail("roleFamilyMember"),
      relationshipSelf: tDetail("relationshipSelf"),
      paymentHoldLine: (since, holdNumber) =>
        tIndividualSummaryValues("paymentHoldActive", { since, holdNumber }),
      fundRecoveryLine: (amount, percent) =>
        tIndividualSummaryValues("fundRecoveryRemainingPercent", {
          amount,
          percent,
        }),
    });
    const gridItems = mapExecutiveFieldsToGrid(items, labelForKey);

    const panels = {
      summary: (
        <IndividualExecutiveOverviewBrief
          ind={ind}
          locale={locale}
          onNavigateTab={onNavigateTab}
          summaryGrid={
            <ExecutiveSummaryIconGrid
              items={gridItems}
              className="executive-summary-icon-grid--field-scale"
            />
          }
        />
      ),
      managementAttention: <ManagementAttentionPanel alerts={ind.alerts} />,
    };

    if (previewSlice) {
      return panels[previewSlice];
    }

    return (
      <DetailLinedTabs
        tabs={overviewTabs}
        active={subTab}
        onChange={(id) => setSubTab(id as OverviewSubTab)}
        ariaLabel={tDetail("subTabsAria")}
        layout={layout}
        panels={layout === "stacked" ? panels : undefined}
      >
        {layout === "tabbed" ? panels[subTab] : null}
      </DetailLinedTabs>
    );
  }

  const hh = data as Household360Record;
  const summary = hh.applicationSummary;
  const tSummaryValues = useTranslations("detail.householdSummaryValues");
  const householdItems = buildHouseholdExecutiveSummaryItems(hh, locale, summary, {
    none: tDetail("none"),
    eligibilityLine: (status, date) =>
      tSummaryValues("eligibilityAssessed", { status, date }),
    paymentHoldLine: (since, holdNumber) =>
      tSummaryValues("paymentHoldActive", { since, holdNumber }),
    fundRecoveryLine: (amount, caseNumber) =>
      tSummaryValues("fundRecoveryRemaining", { amount, caseNumber }),
  });
  const gridItems = mapExecutiveFieldsToGrid(householdItems, labelForKey);

  const panels = {
    summary: (
      <ExecutiveSummaryIconGrid
        items={gridItems}
        className="executive-summary-icon-grid--field-scale"
      />
    ),
    managementAttention: (
      <ManagementAttentionPanel alerts={hh.alerts} showPersonColumn />
    ),
  };

  if (previewSlice) {
    return panels[previewSlice];
  }

  return (
    <DetailLinedTabs
      tabs={overviewTabs}
      active={subTab}
      onChange={(id) => setSubTab(id as OverviewSubTab)}
      ariaLabel={tDetail("subTabsAria")}
      layout={layout}
      panels={layout === "stacked" ? panels : undefined}
    >
      {layout === "tabbed" ? panels[subTab] : null}
    </DetailLinedTabs>
  );
}