"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Individual360Record } from "@/types/360.types";
import { DetailDataTable } from "@/components/dashboard-360/detail/DetailDataTable";
import { DetailTableAccordion } from "@/components/dashboard-360/detail/DetailTableAccordion";
import {
  DetailLinedTabs,
  type DetailLinedTabsLayout,
} from "@/components/dashboard-360/detail/DetailLinedTabs";
import { CocWorkspace } from "@/components/dashboard-360/detail/CocWorkspace";
import { pickLocalized } from "@/lib/utils/localized";
import { Link } from "@/i18n/navigation";
import { useApplyDetailSubTab } from "@/lib/360/use-apply-detail-sub-tab";
import { ROLE_PERMISSION_MATRIX } from "@/lib/auth/rbac";
import { useDemoSession } from "@/providers/DemoSessionProvider";
import { ComplianceCaseStatusBadge } from "@/components/dashboard-360/detail/ComplianceCaseStatusBadge";
import { complianceStatusForApplication } from "@/lib/compliance/compliance-case-status-display";

type IndividualAppSub = "membership" | "coc";
const INDIVIDUAL_SUB_TABS = ["membership", "coc"] as const;

export function Tab2AppHouseholdIndividual({
  data: ind,
  detailSubTab,
  onDetailSubTabHandled,
  layout = "tabbed",
}: {
  data: Individual360Record;
  detailSubTab?: string;
  onDetailSubTabHandled?: () => void;
  layout?: DetailLinedTabsLayout;
}) {
  const locale = useLocale();
  const tDetail = useTranslations("detail");
  const tMembership = useTranslations("detail.sspApplicationMembership");
  const tRbac = useTranslations("rbac");
  const { role, pushAudit } = useDemoSession();
  const [subTab, setSubTab] = useState<IndividualAppSub>("membership");
  useApplyDetailSubTab(
    subTab,
    setSubTab,
    detailSubTab,
    INDIVIDUAL_SUB_TABS,
    onDetailSubTabHandled,
  );
  const [selectedCoc, setSelectedCoc] = useState(
    () => ind.cocHistory[0]?.cocNumber,
  );
  if (!role) return null;
  const perms = ROLE_PERMISSION_MATRIX[role];
  const coc = ind.cocHistory.find((c) => c.cocNumber === selectedCoc);
  const impact = selectedCoc ? ind.cocImpactByNumber?.[selectedCoc] : undefined;

  const tabs = [
    { id: "membership", label: tDetail("subTabs.sspMembership") },
    { id: "coc", label: tDetail("subTabs.changeOfCircumstances") },
  ];

  const membershipPanel = (
        <DetailTableAccordion title={tDetail("subTabs.sspMembership")}>
          <DetailDataTable
            columns={[
              {
                key: "app",
                header: locale === "ar" ? "الطلب" : "Application",
                render: (app) => (
                  <Link
                    href={`/executive-360?mode=app&app=${encodeURIComponent(app.applicationNumber)}`}
                    className="executive-detail-reference-link font-semibold tabular-nums"
                    onClick={() => {
                      if (!role) return;
                      pushAudit({
                        action: "search",
                        actorRole: role,
                        detail: `APP_NUMBER: ${app.applicationNumber}`,
                      });
                    }}
                  >
                    {app.applicationNumber}
                  </Link>
                ),
              },
              {
                key: "type",
                header: locale === "ar" ? "النوع" : "Type",
                render: (app) => pickLocalized(app.applicationType, locale),
              },
              {
                key: "status",
                header: locale === "ar" ? "حالة الطلب" : "Application status",
                render: (app) => app.applicationStatus,
              },
              {
                key: "compliance",
                header: locale === "ar" ? "حالة الامتثال" : "Compliance status",
                render: (app) => {
                  const caseStatus = complianceStatusForApplication(
                    app.applicationNumber,
                    ind.complianceCases,
                  );
                  if (!caseStatus) {
                    return locale === "ar" ? "—" : "—";
                  }
                  return <ComplianceCaseStatusBadge status={caseStatus} />;
                },
              },
              {
                key: "version",
                header: tDetail("applicationHistory.columns.version"),
                render: (app) => app.currentVersion,
              },
              {
                key: "relationship",
                header: tMembership("relationshipColumn"),
                render: (app) => pickLocalized(app.relationshipToHoh, locale),
              },
              {
                key: "hoh",
                header: tMembership("hohColumn"),
                render: (app) => pickLocalized(app.hohName, locale),
              },
            ]}
            rows={ind.applications}
            getRowKey={(a) => a.applicationNumber}
          />
        </DetailTableAccordion>
  );

  const cocPanel = (
        <CocWorkspace
          cocs={ind.cocHistory}
          selectedCoc={selectedCoc}
          onSelect={setSelectedCoc}
          coc={coc}
          impact={impact}
          locale={locale}
          canDetail={perms.canViewCocDetails}
          restrictedLabel={tRbac("cocDetailRestricted")}
        />
  );

  const panels = { membership: membershipPanel, coc: cocPanel };

  return (
    <DetailLinedTabs
      tabs={tabs}
      active={subTab}
      onChange={(id) => setSubTab(id as IndividualAppSub)}
      ariaLabel={tDetail("subTabsAria")}
      layout={layout}
      panels={layout === "stacked" ? panels : undefined}
    >
      {layout === "tabbed" ? panels[subTab] : null}
    </DetailLinedTabs>
  );
}