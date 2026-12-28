"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import type {
  Household360Record,
  Individual360Record,
  MemberWealthRow,
} from "@/types/360.types";
import { DetailDataTable } from "@/components/dashboard-360/detail/DetailDataTable";
import {
  DetailTableAccordion,
  DetailTableAccordionStack,
} from "@/components/dashboard-360/detail/DetailTableAccordion";
import {
  DetailLinedTabs,
  type DetailLinedTabsLayout,
} from "@/components/dashboard-360/detail/DetailLinedTabs";
import { DetailGrid } from "@/components/dashboard-360/detail/DetailGrid";
import { pickLocalized } from "@/lib/utils/localized";
import { SummaryStatTiles } from "@/components/dashboard-360/detail/SummaryStatTiles";
import { SupportLineStackBar } from "@/components/dashboard-360/charts/SupportLineStackBar";
import { SectionCard } from "@/components/dashboard-360/detail/SectionCard";
import { WealthComparePanel } from "@/components/dashboard-360/detail/financial/WealthComparePanel";
import { wealthCompositionFromHousehold } from "@/lib/360/wealth-category-composition";
import { HouseholdMembersTable } from "@/components/dashboard-360/detail/HouseholdMembersTable";
import { getSupportLineAmount } from "@/lib/360/detail-selectors";
import { householdBenefitHouseholdLevel } from "@/lib/360/household-benefit-level";
import { DetailEmptyState } from "@/components/ui/EmptyState";
import { ROLE_PERMISSION_MATRIX } from "@/lib/auth/rbac";
import { useDemoSession } from "@/providers/DemoSessionProvider";
import { useApplyDetailSubTab } from "@/lib/360/use-apply-detail-sub-tab";
import { Button } from "@/components/ui/Button";
import { EligibilityHistoryTable } from "@/components/dashboard-360/detail/EligibilityHistoryTable";
import { EligibilityAssessmentCard } from "@/components/dashboard-360/detail/financial/EligibilityAssessmentCard";
import { BenefitInformationCard } from "@/components/dashboard-360/detail/financial/BenefitInformationCard";
import { Income360Panel } from "@/components/dashboard-360/detail/financial/Income360Panel";
import { WealthSummaryCard } from "@/components/dashboard-360/detail/financial/WealthSummaryCard";
import { HouseholdWealthTotalsCard } from "@/components/dashboard-360/detail/financial/HouseholdWealthTotalsCard";
import { IndividualWealthCategoryAccordions } from "@/components/dashboard-360/detail/financial/IndividualWealthCategoryAccordions";
import { wealthSummaryFromHousehold } from "@/lib/360/wealth-summary-from-household";
import { DeductionsPanel } from "@/components/dashboard-360/detail/financial/DeductionsPanel";
import { formatAed } from "@/lib/utils/formatters";
import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";
import { Tab7Payments } from "@/components/dashboard-360/tabs/Tab7Payments";

const PAYMENT_DETAIL_SUB_TABS = ["history", "holds", "ledger"] as const;

const IND_FIN_SUB_TABS = [
  "cashflow",
  "income",
  "wealth",
  "deductions",
  "eligibilityHistory",
  "payments",
] as const;
const HH_FIN_SUB_TABS = [
  "cashflow",
  "wealthMembers",
  "deductions",
  "eligibilityHistory",
] as const;

type IndFinancialSub = (typeof IND_FIN_SUB_TABS)[number];
type HhFinancialSub = (typeof HH_FIN_SUB_TABS)[number];

export function Tab3Financials({
  data,
  variant,
  detailSubTab,
  onDetailSubTabHandled,
  onNavigateTab,
  layout = "tabbed",
}: {
  data: Individual360Record | Household360Record;
  variant: "individual" | "household";
  detailSubTab?: string;
  onDetailSubTabHandled?: () => void;
  onNavigateTab?: (tab: TabId, subTab?: string) => void;
  layout?: DetailLinedTabsLayout;
}) {
  const locale = useLocale();
  const t = useTranslations("tabs");
  const tOrbit = useTranslations("orbit");
  const tDetail = useTranslations("detail");
  const tFin = useTranslations("detail.financial");
  const tRbac = useTranslations("rbac");
  const { role } = useDemoSession();
  const [indSub, setIndSub] = useState<IndFinancialSub>("cashflow");
  const [hhSub, setHhSub] = useState<HhFinancialSub>("cashflow");
  const indFinSubIntent =
    variant === "individual" &&
    detailSubTab &&
    !(PAYMENT_DETAIL_SUB_TABS as readonly string[]).includes(detailSubTab)
      ? detailSubTab
      : undefined;
  useApplyDetailSubTab(
    indSub,
    setIndSub,
    indFinSubIntent,
    IND_FIN_SUB_TABS,
    onDetailSubTabHandled,
  );
  useEffect(() => {
    if (variant !== "individual" || !detailSubTab) return;
    if (!(PAYMENT_DETAIL_SUB_TABS as readonly string[]).includes(detailSubTab)) {
      return;
    }
    setIndSub("payments");
  }, [variant, detailSubTab]);
  const hhSubIntent =
    variant === "household" && detailSubTab === "wealthTotals"
      ? "wealthMembers"
      : variant === "household"
        ? detailSubTab
        : undefined;
  useApplyDetailSubTab(
    hhSub,
    setHhSub,
    hhSubIntent,
    HH_FIN_SUB_TABS,
    onDetailSubTabHandled,
  );

  if (!role) return null;
  const perms = ROLE_PERMISSION_MATRIX[role];
  const canWealth = perms.canViewWealth;
  const canWealthDrillDown = perms.canViewWealthDrillDown;
  const canIncome = perms.canViewIncome;
  const canDeductions = perms.canViewDeductions;
  const provenanceLabel = tDetail("provenanceLabel");
  const viewCocLabel = tDetail("viewOpenCoc");

  if (variant === "individual") {
    const ind = data as Individual360Record;
    const hasOpenCoc = ind.cocHistory.some((c) => c.currentStatus === "Open");
    const supportLine =
      getSupportLineAmount(ind) ?? ind.eligibility.eligibilityThreshold;
    const benefit = ind.benefits.householdLevel.netPayableBenefit;

    const tabs = [
      { id: "cashflow", label: tDetail("subTabs.cashflowAndEligibility") },
      { id: "income", label: tDetail("subTabs.incomeSources") },
      { id: "wealth", label: tDetail("subTabs.wealthDetail") },
      ...(ind.deductions?.length
        ? [{ id: "deductions", label: tDetail("subTabs.deductions") }]
        : []),
      ...(ind.eligibilityHistory?.length
        ? [{ id: "eligibilityHistory", label: tDetail("subTabs.eligibilityHistory") }]
        : []),
      { id: "payments", label: tOrbit("nodes.payments") },
    ];

    const renderIndPanel = (sub: IndFinancialSub): ReactNode => {
      if (sub === "cashflow") {
        return (
          <div className="executive-financial-cashflow-layout">
            <SummaryStatTiles
              items={[
                {
                  label: tFin("totalMonthlyIncome"),
                  value: canIncome
                    ? formatAed(ind.income.totalMonthlyIncome)
                    : "—",
                  iconKey: "individualIncome",
                },
                {
                  label: tFin("totalBenefitAmount"),
                  value: formatAed(ind.benefits.householdLevel.totalBenefitAmount),
                  iconKey: "currentBenefitAmount",
                },
                {
                  label: tFin("netPayableBenefit"),
                  value: formatAed(ind.benefits.householdLevel.netPayableBenefit),
                  iconKey: "monthlyBenefit",
                },
              ]}
            />
            <DetailTableAccordionStack>
              <BenefitInformationCard
                benefits={ind.benefits}
                variant="individual"
                locale={locale}
              />
              <DetailGrid className="executive-financial-cashflow-pair">
                <div className="min-w-0">
                  <DetailTableAccordion title={tFin("cashflowVsSupportLine")}>
                    {!canIncome ? (
                      <p className="text-sm text-[var(--text-muted)]">
                        {tRbac("restrictedPolicy")}
                      </p>
                    ) : (
                      <SupportLineStackBar
                        income={ind.income.eligibilityUsedTotal}
                        benefit={benefit}
                        supportLine={supportLine}
                        locale={locale}
                      />
                    )}
                  </DetailTableAccordion>
                </div>
                <EligibilityAssessmentCard
                  eligibility={ind.eligibility}
                  locale={locale}
                  incomeForComparison={ind.income.eligibilityUsedTotal}
                />
              </DetailGrid>
            </DetailTableAccordionStack>
          </div>
        );
      }
      if (sub === "income") {
        return (
          <Income360Panel
            income={ind.income}
            canIncome={canIncome}
            restrictedLabel={tRbac("restrictedPolicy")}
            locale={locale}
          />
        );
      }
      if (sub === "wealth") {
        return (
          <IndividualWealthTab
            ind={ind}
            locale={locale}
            canWealth={canWealth}
            canWealthDrillDown={canWealthDrillDown}
            hasOpenCoc={hasOpenCoc}
            onNavigateTab={onNavigateTab}
            canViewCocDetails={perms.canViewCocDetails}
            viewCocLabel={viewCocLabel}
            provenanceLabel={provenanceLabel}
            restrictedLabel={tRbac("restrictedPolicy")}
            drillDownRestrictedLabel={tRbac("wealthDrillDownRestricted")}
          />
        );
      }
      if (sub === "deductions") {
        return (
          <DeductionsPanel
            deductions={ind.deductions}
            canView={canDeductions}
            restrictedLabel={tRbac("restrictedPolicy")}
            locale={locale}
            onNavigateTab={onNavigateTab}
          />
        );
      }
      if (sub === "eligibilityHistory") {
        return (
          <EligibilityHistoryTable
            rows={ind.eligibilityHistory ?? []}
            title={tDetail("subTabs.eligibilityHistory")}
          />
        );
      }
      if (sub === "payments") {
        return (
          <Tab7Payments
            data={ind}
            detailSubTab={
              detailSubTab &&
              (PAYMENT_DETAIL_SUB_TABS as readonly string[]).includes(
                detailSubTab,
              )
                ? detailSubTab
                : undefined
            }
            onDetailSubTabHandled={onDetailSubTabHandled}
            layout={layout}
          />
        );
      }
      return null;
    };

    const indPanels = Object.fromEntries(
      tabs.map((tab) => [tab.id, renderIndPanel(tab.id as IndFinancialSub)]),
    );

    return (
      <DetailLinedTabs
        tabs={tabs}
        active={indSub}
        onChange={(id) => setIndSub(id as IndFinancialSub)}
        ariaLabel={tDetail("subTabsAria")}
        layout={layout}
        panels={layout === "stacked" ? indPanels : undefined}
      >
        {layout === "tabbed" ? renderIndPanel(indSub) : null}
      </DetailLinedTabs>
    );
  }

  const hh = data as Household360Record;
  const supportLine = hh.supportLineAmount ?? hh.eligibility.eligibilityThreshold;
  const hhHasOpenCoc = hh.householdCocHistory.some(
    (c) => c.currentStatus === "Open",
  );
  const householdBenefits: Individual360Record["benefits"] = {
    householdLevel: householdBenefitHouseholdLevel(hh),
  };

  const hhTabs = [
    { id: "cashflow", label: tDetail("subTabs.cashflowAndEligibility") },
    { id: "wealthMembers", label: tDetail("subTabs.wealthDetail") },
    ...(hh.deductions?.length
      ? [{ id: "deductions", label: tDetail("subTabs.deductions") }]
      : []),
    ...(hh.eligibilityHistory?.length
      ? [{ id: "eligibilityHistory", label: tDetail("subTabs.eligibilityHistory") }]
      : []),
  ];

  const renderHhPanel = (sub: HhFinancialSub): ReactNode => {
    if (sub === "cashflow") {
      return (
        <div className="executive-financial-cashflow-layout">
          <SummaryStatTiles
            items={[
              {
                label: tFin("totalHouseholdIncome"),
                value: canIncome
                  ? formatAed(hh.financials.totalHouseholdIncome)
                  : "—",
                iconKey: "householdIncome",
              },
              {
                label: tFin("totalBenefitAmount"),
                value: formatAed(hh.financials.totalBenefitAmount),
                iconKey: "currentBenefitAmount",
              },
              {
                label: tFin("netPayableBenefit"),
                value: formatAed(hh.financials.netPayableBenefit),
                iconKey: "monthlyBenefit",
              },
            ]}
          />
          <DetailTableAccordionStack>
            <BenefitInformationCard
              benefits={householdBenefits}
              variant="household"
              locale={locale}
            />
            <DetailGrid className="executive-financial-cashflow-pair">
              <div className="min-w-0">
                <DetailTableAccordion title={tFin("cashflowVsSupportLine")}>
                  {!canIncome ? (
                    <p className="text-sm text-[var(--text-muted)]">
                      {tRbac("restrictedPolicy")}
                    </p>
                  ) : (
                    <SupportLineStackBar
                      income={
                        hh.eligibility.totalCalculatedIncome ??
                        hh.financials.totalHouseholdIncome
                      }
                      benefit={hh.financials.netPayableBenefit}
                      supportLine={supportLine}
                      locale={locale}
                    />
                  )}
                </DetailTableAccordion>
              </div>
              <EligibilityAssessmentCard
                eligibility={hh.eligibility}
                locale={locale}
              />
            </DetailGrid>
            <DetailTableAccordion title={tFin("memberRollupTitle")}>
              <HouseholdMembersTable
                members={hh.members}
                canViewIncome={canIncome}
              />
            </DetailTableAccordion>
          </DetailTableAccordionStack>
        </div>
      );
    }
    if (sub === "wealthMembers") {
      return (
        <HouseholdWealthTab
          hh={hh}
          locale={locale}
          canWealth={canWealth}
          canWealthDrillDown={canWealthDrillDown}
          hhHasOpenCoc={hhHasOpenCoc}
          onNavigateTab={onNavigateTab}
          canViewCocDetails={perms.canViewCocDetails}
          viewCocLabel={viewCocLabel}
          t={t}
          tRbac={tRbac}
        />
      );
    }
    if (sub === "deductions") {
      return (
        <DeductionsPanel
          deductions={hh.deductions}
          canView={canDeductions}
          restrictedLabel={tRbac("restrictedPolicy")}
          locale={locale}
          onNavigateTab={onNavigateTab}
        />
      );
    }
    if (sub === "eligibilityHistory") {
      return (
        <EligibilityHistoryTable
          rows={hh.eligibilityHistory ?? []}
          title={tDetail("subTabs.eligibilityHistory")}
        />
      );
    }
    return null;
  };

  const hhPanels = Object.fromEntries(
    hhTabs.map((tab) => [tab.id, renderHhPanel(tab.id as HhFinancialSub)]),
  );

  return (
    <DetailLinedTabs
      tabs={hhTabs}
      active={hhSub}
      onChange={(id) => setHhSub(id as HhFinancialSub)}
      ariaLabel={tDetail("subTabsAria")}
      layout={layout}
      panels={layout === "stacked" ? hhPanels : undefined}
    >
      {layout === "tabbed" ? renderHhPanel(hhSub) : null}
    </DetailLinedTabs>
  );
}

function IndividualWealthTab({
  ind,
  locale,
  canWealth,
  canWealthDrillDown,
  hasOpenCoc,
  onNavigateTab,
  canViewCocDetails,
  viewCocLabel,
  provenanceLabel,
  restrictedLabel,
  drillDownRestrictedLabel,
}: {
  ind: Individual360Record;
  locale: string;
  canWealth: boolean;
  canWealthDrillDown: boolean;
  hasOpenCoc: boolean;
  onNavigateTab?: (tab: TabId, subTab?: string) => void;
  canViewCocDetails: boolean;
  viewCocLabel: string;
  provenanceLabel: string;
  restrictedLabel: string;
  drillDownRestrictedLabel: string;
}) {
  const tEmpty = useTranslations("detail.empty");

  return (
    <div className="executive-financial-cashflow-layout">
      {ind.wealth ? (
        <WealthSummaryCard
          wealth={ind.wealth}
          wealthAssets={ind.wealthAssets}
          locale={locale}
          canView={canWealth}
          canViewDrillDown={canWealthDrillDown}
          restrictedLabel={restrictedLabel}
          drillDownRestrictedLabel={drillDownRestrictedLabel}
          provenanceLabel={provenanceLabel}
        />
      ) : !canWealth ? (
        <p className="text-sm text-[var(--text-muted)]">{restrictedLabel}</p>
      ) : (
        <DetailEmptyState message={tEmpty("noData")} icon="chart" />
      )}
      {canWealthDrillDown &&
      hasOpenCoc &&
      onNavigateTab &&
      canViewCocDetails ? (
        <div className="executive-financial-detail-cta">
          <Button
            type="button"
            variant="primary"
            onClick={() => onNavigateTab("appHousehold", "coc")}
          >
            {viewCocLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function HouseholdWealthTab({
  hh,
  locale,
  canWealth,
  canWealthDrillDown,
  hhHasOpenCoc,
  onNavigateTab,
  canViewCocDetails,
  viewCocLabel,
  t,
  tRbac,
}: {
  hh: Household360Record;
  locale: string;
  canWealth: boolean;
  canWealthDrillDown: boolean;
  hhHasOpenCoc: boolean;
  onNavigateTab?: (tab: TabId, subTab?: string) => void;
  canViewCocDetails: boolean;
  viewCocLabel: string;
  t: ReturnType<typeof useTranslations<"tabs">>;
  tRbac: ReturnType<typeof useTranslations<"rbac">>;
}) {
  const tFin = useTranslations("detail.financial");
  const householdWealth = hh.householdWealth;

  return (
    <div className="executive-financial-cashflow-layout">
      {householdWealth ? (
        <>
          <SummaryStatTiles
            items={[
              {
                label: tFin("combinedWealth"),
                value: formatAed(householdWealth.totalCombinedWealth),
                iconKey: "combinedWealth",
              },
              {
                label: tFin("wealthThreshold"),
                value:
                  householdWealth.wealthThreshold != null
                    ? formatAed(householdWealth.wealthThreshold)
                    : "—",
                iconKey: "wealthThreshold",
              },
              {
                label: tFin("thresholdExceeded"),
                value: householdWealth.thresholdExceeded ? tFin("yes") : tFin("no"),
                iconKey: "thresholdExceeded",
              },
            ]}
          />
          {householdWealth.wealthThreshold != null ? (
            <SectionCard title={tFin("wealthVsThreshold")}>
              <WealthComparePanel
                totalWealth={householdWealth.totalCombinedWealth}
                wealthThreshold={householdWealth.wealthThreshold}
                composition={wealthCompositionFromHousehold(householdWealth)}
                showComposition={canWealthDrillDown}
              />
            </SectionCard>
          ) : null}
          <DetailTableAccordionStack>
            <HouseholdWealthTotalsCard
              breakdownOnly
              householdWealth={householdWealth}
              locale={locale}
            />
            {canWealthDrillDown && hh.householdWealthAssets?.length ? (
              <IndividualWealthCategoryAccordions
                wealth={wealthSummaryFromHousehold(
                  householdWealth,
                  hh.householdWealthAssets,
                )}
                wealthAssets={hh.householdWealthAssets}
                locale={locale}
              />
            ) : null}
            <WealthByMemberAccordion
              hh={hh}
              canWealth={canWealth}
              locale={locale}
              t={t}
              tRbac={tRbac}
            />
          </DetailTableAccordionStack>
        </>
      ) : (
        <WealthByMemberAccordion
          hh={hh}
          canWealth={canWealth}
          locale={locale}
          t={t}
          tRbac={tRbac}
        />
      )}
      {canWealthDrillDown &&
      hhHasOpenCoc &&
      onNavigateTab &&
      canViewCocDetails ? (
        <div className="executive-financial-detail-cta">
          <Button
            type="button"
            variant="primary"
            onClick={() => onNavigateTab("appHousehold", "coc")}
          >
            {viewCocLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function WealthByMemberAccordion({
  hh,
  canWealth,
  locale,
  t,
  tRbac,
}: {
  hh: Household360Record;
  canWealth: boolean;
  locale: string;
  t: ReturnType<typeof useTranslations<"tabs">>;
  tRbac: ReturnType<typeof useTranslations<"rbac">>;
}) {
  const tFin = useTranslations("detail.financial");
  const tEmpty = useTranslations("detail.empty");

  return (
    <DetailTableAccordion title={tFin("wealthByMemberTitle")}>
      {!canWealth ? (
        <p className="p-4 text-sm text-[var(--text-muted)]">
          {tRbac("restrictedPolicy")}
        </p>
      ) : !hh.memberWealth?.length ? (
        <div className="p-4">
          <DetailEmptyState message={tEmpty("noData")} icon="table" />
        </div>
      ) : (
        <DetailDataTable
          columns={[
            {
              key: "name",
              header: t("memberName"),
              render: (r: MemberWealthRow) =>
                pickLocalized(r.memberName, locale),
            },
            {
              key: "prop",
              header: tFin("properties"),
              render: (r: MemberWealthRow) => String(r.properties),
            },
            {
              key: "lic",
              header: tFin("licenses"),
              render: (r: MemberWealthRow) => String(r.licenses),
            },
            {
              key: "veh",
              header: tFin("vehicles"),
              render: (r: MemberWealthRow) => String(r.vehicles),
            },
            {
              key: "sav",
              header: tFin("savings"),
              render: (r: MemberWealthRow) => formatAed(r.savings),
            },
            {
              key: "stk",
              header: tFin("stocks"),
              render: (r: MemberWealthRow) => formatAed(r.stocks),
            },
          ]}
          rows={hh.memberWealth}
          getRowKey={(r: MemberWealthRow) => pickLocalized(r.memberName, "en")}
        />
      )}
    </DetailTableAccordion>
  );
}