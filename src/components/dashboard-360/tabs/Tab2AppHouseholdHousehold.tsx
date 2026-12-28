"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Household360Record } from "@/types/360.types";
import { DetailTableAccordion } from "@/components/dashboard-360/detail/DetailTableAccordion";
import {
  DetailLinedTabs,
  type DetailLinedTabsLayout,
} from "@/components/dashboard-360/detail/DetailLinedTabs";
import { CocWorkspace } from "@/components/dashboard-360/detail/CocWorkspace";
import { HouseholdMembersTable } from "@/components/dashboard-360/detail/HouseholdMembersTable";
import { ApplicationHistoryPanel } from "@/components/dashboard-360/detail/ApplicationHistoryPanel";
import { useApplyDetailSubTab } from "@/lib/360/use-apply-detail-sub-tab";
import { ROLE_PERMISSION_MATRIX } from "@/lib/auth/rbac";
import { useDemoSession } from "@/providers/DemoSessionProvider";

type HouseholdAppSub = "members" | "lifecycle" | "coc";
const HOUSEHOLD_SUB_TABS = ["members", "lifecycle", "coc"] as const;

export function Tab2AppHouseholdHousehold({
  data: hh,
  detailSubTab,
  onDetailSubTabHandled,
  layout = "tabbed",
}: {
  data: Household360Record;
  detailSubTab?: string;
  onDetailSubTabHandled?: () => void;
  layout?: DetailLinedTabsLayout;
}) {
  const locale = useLocale();
  const tDetail = useTranslations("detail");
  const tMembers = useTranslations("detail.membersTable");
  const tRbac = useTranslations("rbac");
  const { role } = useDemoSession();
  const [subTab, setSubTab] = useState<HouseholdAppSub>("members");
  useApplyDetailSubTab(
    subTab,
    setSubTab,
    detailSubTab,
    HOUSEHOLD_SUB_TABS,
    onDetailSubTabHandled,
  );
  const cocs = hh.householdCocHistory;
  const [selectedCoc, setSelectedCoc] = useState(() => cocs[0]?.cocNumber);
  if (!role) return null;
  const perms = ROLE_PERMISSION_MATRIX[role];
  const coc = cocs.find((c) => c.cocNumber === selectedCoc);
  const impact = selectedCoc ? hh.cocImpactByNumber?.[selectedCoc] : undefined;

  const tabs = [
    { id: "members", label: tDetail("subTabs.members") },
    { id: "lifecycle", label: tDetail("subTabs.lifecycle") },
    { id: "coc", label: tDetail("subTabs.changeOfCircumstances") },
  ];

  const panels = {
    members: (
        <DetailTableAccordion title={tMembers("sectionTitle")}>
          <HouseholdMembersTable
            members={hh.members}
            canViewIncome={perms.canViewIncome}
          />
        </DetailTableAccordion>
    ),
    lifecycle: (
        <DetailTableAccordion title={tDetail("subTabs.lifecycle")}>
          <ApplicationHistoryPanel
            milestoneSteps={hh.milestoneSteps}
            statusAuditLog={hh.statusAuditLog}
            defaultApplicationVersion={hh.applicationVersion}
          />
        </DetailTableAccordion>
    ),
    coc: (
        <CocWorkspace
          cocs={cocs}
          selectedCoc={selectedCoc}
          onSelect={setSelectedCoc}
          coc={coc}
          impact={impact}
          locale={locale}
          canDetail={perms.canViewCocDetails}
          restrictedLabel={tRbac("cocDetailRestricted")}
        />
    ),
  };

  return (
    <DetailLinedTabs
      tabs={tabs}
      active={subTab}
      onChange={(id) => setSubTab(id as HouseholdAppSub)}
      ariaLabel={tDetail("subTabsAria")}
      layout={layout}
      panels={layout === "stacked" ? panels : undefined}
    >
      {layout === "tabbed" ? panels[subTab] : null}
    </DetailLinedTabs>
  );
}