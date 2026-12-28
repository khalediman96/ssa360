"use client";

import { useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import type {
  Household360Record,
  Individual360Record,
} from "@/types/360.types";
import { DetailDataTable } from "@/components/dashboard-360/detail/DetailDataTable";
import {
  DetailTableAccordion,
  DetailTableAccordionStack,
} from "@/components/dashboard-360/detail/DetailTableAccordion";
import { fundRecoveryTableColumns } from "@/components/dashboard-360/detail/fundRecoveryTableColumns";
import { KvList } from "@/components/dashboard-360/detail/KvList";
import {
  DetailLinedTabs,
  type DetailLinedTabsLayout,
} from "@/components/dashboard-360/detail/DetailLinedTabs";
import { getPaymentHolds } from "@/lib/360/detail-selectors";
import { paymentHoldTableColumns } from "@/components/dashboard-360/detail/paymentHoldTableColumns";
import { pickLocalized } from "@/lib/utils/localized";
import { formatAed } from "@/lib/utils/formatters";
import { ROLE_PERMISSION_MATRIX } from "@/lib/auth/rbac";
import { useDemoSession } from "@/providers/DemoSessionProvider";
import { DataProvenanceTag } from "@/components/ui/DataProvenanceTag";
import { DeductionActiveIcon } from "@/components/ui/DeductionActiveIcon";
import { ComplianceCaseStatusBadge } from "@/components/dashboard-360/detail/ComplianceCaseStatusBadge";
import { useApplyDetailSubTab } from "@/lib/360/use-apply-detail-sub-tab";
const IND_CASE_SUB_TABS = ["health", "cases", "holds"] as const;
const HH_CASE_SUB_TABS = ["cases", "holds"] as const;

export function Tab5CasesCompliance({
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
  const locale = useLocale();
  const tRbac = useTranslations("rbac");
  const { role } = useDemoSession();
  if (!role) return null;
  const perms = ROLE_PERMISSION_MATRIX[role];
  const holds = getPaymentHolds(data);
  const fundRecovery =
    variant === "household"
      ? (data as Household360Record).fundRecovery ?? []
      : (data as Individual360Record).fundRecovery ?? [];

  const complianceCases =
    variant === "individual"
      ? (data as Individual360Record).complianceCases
      : (data as Household360Record).complianceCases;
  const rejectCases = data.rejectCases;
  const deductions = data.deductions;
  const tDetail = useTranslations("detail");
  const [indSub, setIndSub] = useState<"health" | "cases" | "holds">("cases");
  const [hhSub, setHhSub] = useState<"cases" | "holds">("cases");
  const indCaseSubIntent =
    variant === "individual" ? detailSubTab : undefined;
  useApplyDetailSubTab(
    indSub,
    setIndSub,
    indCaseSubIntent,
    IND_CASE_SUB_TABS,
    onDetailSubTabHandled,
  );
  useApplyDetailSubTab(
    hhSub,
    setHhSub,
    variant === "household" ? detailSubTab : undefined,
    HH_CASE_SUB_TABS,
    onDetailSubTabHandled,
  );

  if (variant === "individual") {
    const ind = data as Individual360Record;
    const health = ind.profile.disabilityHealth;

    const tabs = [
      { id: "health", label: tDetail("subTabs.healthDisability") },
      { id: "cases", label: tDetail("subTabs.complianceAndDeductions") },
      { id: "holds", label: tDetail("subTabs.holdsAndRecovery") },
    ];

    const renderIndCasePanel = (sub: (typeof IND_CASE_SUB_TABS)[number]): ReactNode => {
      if (sub === "health") {
        return (
          <DetailTableAccordionStack>
            <DetailTableAccordion title={tDetail("subTabs.healthDisability")}>
              {!perms.canViewHealth || !health ? (
                <p className="text-sm text-[var(--text-muted)]">
                  {tRbac("restrictedPolicy")}
                </p>
              ) : (
                <>
                  <KvList
                    items={[
                      {
                        label: tDetail("health.condition"),
                        value: pickLocalized(health.healthCondition, locale),
                      },
                      {
                        label: tDetail("health.documentation"),
                        value: pickLocalized(health.documentationStatus, locale),
                      },
                    ]}
                  />
                  <DataProvenanceTag
                    provenance={ind.profile.provenance}
                    label={tDetail("provenanceLabel")}
                  />
                </>
              )}
            </DetailTableAccordion>
          </DetailTableAccordionStack>
        );
      }
      if (sub === "cases") {
        return (
            <CasesTables
              locale={locale}
              rjCasesTitle={tDetail("subTabs.rjCases")}
              canCompliance={perms.canViewCompliance}
              canCaseDetail={perms.canViewComplianceCaseDetails}
              restricted={tRbac("restrictedPolicy")}
              caseRestricted={tRbac("caseDetailRestricted")}
              complianceCases={complianceCases}
              rejectCases={rejectCases}
              deductions={deductions}
            />
        );
      }
      if (sub === "holds") {
        return (
            <FundRecoverySection
              locale={locale}
              rows={fundRecovery}
              holds={holds}
            />
        );
      }
      return null;
    };

    const indCasePanels = Object.fromEntries(
      tabs.map((tab) => [
        tab.id,
        renderIndCasePanel(tab.id as (typeof IND_CASE_SUB_TABS)[number]),
      ]),
    );

    return (
      <div className="space-y-4">
        <DetailLinedTabs
          tabs={tabs}
          active={indSub}
          onChange={(id) => setIndSub(id as typeof indSub)}
          ariaLabel={tDetail("subTabsAria")}
          layout={layout}
          panels={layout === "stacked" ? indCasePanels : undefined}
        >
          {layout === "tabbed" ? renderIndCasePanel(indSub) : null}
        </DetailLinedTabs>
      </div>
    );
  }

  const hhTabs = [
    { id: "cases", label: tDetail("subTabs.complianceAndDeductions") },
    { id: "holds", label: tDetail("subTabs.holdsAndRecovery") },
  ];

  const renderHhCasePanel = (sub: (typeof HH_CASE_SUB_TABS)[number]): ReactNode => {
    if (sub === "cases") {
      return (
          <CasesTables
            locale={locale}
            rjCasesTitle={tDetail("subTabs.rjCases")}
            canCompliance={perms.canViewCompliance}
            canCaseDetail={perms.canViewComplianceCaseDetails}
            restricted={tRbac("restrictedPolicy")}
            caseRestricted={tRbac("caseDetailRestricted")}
            complianceCases={complianceCases}
            rejectCases={rejectCases}
            deductions={deductions}
          />
      );
    }
    if (sub === "holds") {
      return (
          <FundRecoverySection
            locale={locale}
            rows={fundRecovery}
            holds={holds}
          />
      );
    }
    return null;
  };

  const hhCasePanels = Object.fromEntries(
    hhTabs.map((tab) => [
      tab.id,
      renderHhCasePanel(tab.id as (typeof HH_CASE_SUB_TABS)[number]),
    ]),
  );

  return (
    <div className="space-y-4">
      <DetailLinedTabs
        tabs={hhTabs}
        active={hhSub}
        onChange={(id) => setHhSub(id as typeof hhSub)}
        ariaLabel={tDetail("subTabsAria")}
        layout={layout}
        panels={layout === "stacked" ? hhCasePanels : undefined}
      >
        {layout === "tabbed" ? renderHhCasePanel(hhSub) : null}
      </DetailLinedTabs>
    </div>
  );
}

export function FundRecoverySection({
  locale,
  rows,
  holds,
}: {
  locale: string;
  rows: NonNullable<Household360Record["fundRecovery"]>;
  holds: ReturnType<typeof getPaymentHolds>;
}) {
  return (
    <DetailTableAccordionStack>
      <DetailTableAccordion
        title={locale === "ar" ? "سجل إيقاف الدفع" : "Payment hold log"}
      >
        <DetailDataTable
          columns={paymentHoldTableColumns(locale)}
          rows={holds}
          getRowKey={(h) => h.holdNumber}
        />
      </DetailTableAccordion>
      <DetailTableAccordion
        title={locale === "ar" ? "استرداد الأموال" : "Fund recovery"}
      >
        <DetailDataTable
          columns={fundRecoveryTableColumns(locale)}
          rows={rows}
          getRowKey={(r) => r.caseNumber}
        />
      </DetailTableAccordion>
    </DetailTableAccordionStack>
  );
}

function CasesTables({
  locale,
  rjCasesTitle,
  canCompliance,
  canCaseDetail,
  restricted,
  caseRestricted,
  complianceCases,
  rejectCases,
  deductions,
}: {
  locale: string;
  rjCasesTitle: string;
  canCompliance: boolean;
  canCaseDetail: boolean;
  restricted: string;
  caseRestricted: string;
  complianceCases?: Individual360Record["complianceCases"];
  rejectCases: Individual360Record["rejectCases"];
  deductions?: Individual360Record["deductions"];
}) {
  const tFinancial = useTranslations("detail.financial");

  if (!canCompliance) {
    return <p className="text-sm text-[var(--text-muted)]">{restricted}</p>;
  }

  return (
    <DetailTableAccordionStack>
      <DetailTableAccordion
        title={locale === "ar" ? "حالات الامتثال" : "Compliance cases"}
      >
        <DetailDataTable
          columns={[
            {
              key: "num",
              header: locale === "ar" ? "رقم الحالة" : "Case",
              render: (c) => c.caseNumber,
            },
            {
              key: "type",
              header: locale === "ar" ? "النوع" : "Type",
              render: (c) =>
                canCaseDetail
                  ? pickLocalized(c.caseType, locale)
                  : caseRestricted,
            },
            {
              key: "status",
              header: locale === "ar" ? "الحالة" : "Status",
              render: (c) => (
                <ComplianceCaseStatusBadge status={c.currentStatus} />
              ),
            },
          ]}
          rows={complianceCases ?? []}
          getRowKey={(c) => c.caseNumber}
        />
      </DetailTableAccordion>
      <DetailTableAccordion title={rjCasesTitle}>
        <DetailDataTable
          columns={[
            {
              key: "num",
              header: locale === "ar" ? "رقم حالة RJ" : "RJ case #",
              render: (c) => c.caseNumber,
            },
            {
              key: "reason",
              header: locale === "ar" ? "السبب" : "Reason",
              render: (c) => pickLocalized(c.reason, locale),
            },
          ]}
          rows={rejectCases}
          getRowKey={(c) => c.caseNumber}
        />
      </DetailTableAccordion>
      {deductions != null ? (
        <DetailTableAccordion
          title={locale === "ar" ? "الاستقطاعات" : "Deductions"}
        >
          <DetailDataTable
            tableClassName="executive-detail-table--deductions"
            columns={[
              {
                key: "id",
                header: locale === "ar" ? "استقطاع" : "Deduction",
                render: (d) => d.deductionId,
              },
              {
                key: "monthly",
                header: locale === "ar" ? "شهري" : "Monthly",
                className: "executive-detail-table__cell--monthly",
                render: (d) => formatAed(d.monthlyDeduction),
              },
              {
                key: "active",
                header: locale === "ar" ? "نشط" : "Active",
                className: "executive-detail-table__cell--deduction-active",
                render: (d) => (
                  <DeductionActiveIcon
                    active={d.isActive}
                    activeLabel={tFinancial("active")}
                    inactiveLabel={tFinancial("inactive")}
                  />
                ),
              },
            ]}
            rows={deductions}
            getRowKey={(d) => d.deductionId}
          />
        </DetailTableAccordion>
      ) : null}
    </DetailTableAccordionStack>
  );
}