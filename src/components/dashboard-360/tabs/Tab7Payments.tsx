"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Household360Record, Individual360Record } from "@/types/360.types";
import {
  DetailLinedTabs,
  type DetailLinedTabsLayout,
} from "@/components/dashboard-360/detail/DetailLinedTabs";
import { SectionCard } from "@/components/dashboard-360/detail/SectionCard";
import { SummaryStatTiles } from "@/components/dashboard-360/detail/SummaryStatTiles";
import { DetailDataTable } from "@/components/dashboard-360/detail/DetailDataTable";
import {
  DetailTableAccordion,
  DetailTableAccordionStack,
} from "@/components/dashboard-360/detail/DetailTableAccordion";
import { PaymentHistoryChart } from "@/components/dashboard-360/charts/PaymentHistoryChart";
import { PaymentCycleSelectList } from "@/components/dashboard-360/detail/PaymentCycleSelectList";
import {
  getPaymentCyclesPendingOrHold,
  getPaymentHistory,
  getPaymentHistorySummary,
  getPaymentHolds,
} from "@/lib/360/detail-selectors";
import { formatAed } from "@/lib/utils/formatters";
import { paymentHoldTableColumns } from "@/components/dashboard-360/detail/paymentHoldTableColumns";
import { PaymentCycleDetailCards } from "@/components/dashboard-360/detail/PaymentCycleDetailCards";
import { useApplyDetailSubTab } from "@/lib/360/use-apply-detail-sub-tab";

const PAYMENT_SUB_TABS = ["history", "holds", "ledger"] as const;

export function Tab7Payments({
  data,
  detailSubTab,
  onDetailSubTabHandled,
  layout = "tabbed",
}: {
  data: Individual360Record | Household360Record;
  detailSubTab?: string;
  onDetailSubTabHandled?: () => void;
  layout?: DetailLinedTabsLayout;
}) {
  const locale = useLocale();
  const t = useTranslations("tabs");
  const tDetail = useTranslations("detail");
  type PaySub = "history" | "holds" | "ledger";
  const [paySub, setPaySub] = useState<PaySub>("history");
  useApplyDetailSubTab(
    paySub,
    setPaySub,
    detailSubTab,
    PAYMENT_SUB_TABS,
    onDetailSubTabHandled,
  );
  const cycles = getPaymentHistory(data);
  const summary = getPaymentHistorySummary(data);
  const holds = getPaymentHolds(data);
  const pendingCycles = getPaymentCyclesPendingOrHold(data);
  const [selectedId, setSelectedId] = useState(
    () => cycles.find((c) => c.status === "Paid")?.id ?? cycles[0]?.id,
  );

  const selected = useMemo(
    () => cycles.find((c) => c.id === selectedId) ?? cycles[0],
    [cycles, selectedId],
  );

  const payTabs = [
    { id: "history", label: tDetail("subTabs.paymentHistory") },
    { id: "holds", label: tDetail("subTabs.holdsAndForecast") },
    { id: "ledger", label: tDetail("subTabs.cycleLedger") },
  ];

  const renderPayPanel = (sub: PaySub): ReactNode => {
    if (sub === "history") {
      return (
        <div className="space-y-4">
      {summary ? (
        <SummaryStatTiles
          items={[
            {
              label: locale === "ar" ? "إجمالي المدفوع" : "Total paid",
              value: formatAed(summary.totalPaid),
              iconKey: "totalPaid",
            },
            {
              label: locale === "ar" ? "دورات مدفوعة" : "Paid cycles",
              value: String(summary.paidCycleCount),
              iconKey: "paidCycles",
            },
            {
              label: locale === "ar" ? "آخر دفعة" : "Last paid",
              value: `${summary.lastPaidDate} · ${formatAed(summary.lastPaidAmount)}`,
              iconKey: "lastPaid",
            },
          ]}
        />
      ) : null}

      <SectionCard title={t("payments")}>
        <div className="executive-payment-panel">
          <PaymentHistoryChart
            cycles={cycles}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
          <PaymentCycleSelectList
            cycles={cycles}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </div>
        {selected ? <PaymentCycleDetailCards cycle={selected} /> : null}
      </SectionCard>
        </div>
      );
    }
    if (sub === "holds") {
      return (
        <DetailTableAccordionStack>
          <DetailTableAccordion
            title={locale === "ar" ? "سجل إيقاف الدفع" : "Payment hold log"}
          >
            <DetailDataTable
              columns={paymentHoldTableColumns(locale)}
              rows={holds}
              getRowKey={(r) => r.holdNumber}
            />
          </DetailTableAccordion>
          <DetailTableAccordion
            title={
              locale === "ar" ? "دورات مجدولة / معلقة" : "Scheduled & pending cycles"
            }
          >
            <DetailDataTable
              columns={[
                {
                  key: "cycle",
                  header: locale === "ar" ? "دورة مجدولة" : "Forecast cycle",
                  render: (r) => r.cycleLabel,
                },
                {
                  key: "gross",
                  header: locale === "ar" ? "إجمالي" : "Gross",
                  render: (r) => formatAed(r.grossBenefit),
                },
                {
                  key: "ded",
                  header: locale === "ar" ? "استقطاعات" : "Deductions",
                  render: (r) =>
                    r.deductions > 0 ? `−${formatAed(r.deductions)}` : "—",
                },
                {
                  key: "net",
                  header: locale === "ar" ? "صافي" : "Net",
                  render: (r) => formatAed(r.netAmount),
                },
                {
                  key: "status",
                  header: locale === "ar" ? "الحالة" : "Status",
                  render: (r) => r.status,
                },
                {
                  key: "ref",
                  header: locale === "ar" ? "مرجع" : "Ref",
                  render: (r) =>
                    r.holdRef ?? r.caseRef ?? r.cocRef ?? r.paymentRef ?? "—",
                },
              ]}
              rows={pendingCycles}
              getRowKey={(r) => r.id}
            />
          </DetailTableAccordion>
        </DetailTableAccordionStack>
      );
    }
    if (sub === "ledger") {
      return (
        <DetailTableAccordion
          title={locale === "ar" ? "سجل الدورات" : "Cycle detail"}
        >
        <DetailDataTable
          columns={[
            {
              key: "cycle",
              header: locale === "ar" ? "الدورة" : "Cycle",
              render: (r) => r.cycleLabel,
            },
            {
              key: "sched",
              header: locale === "ar" ? "مجدول" : "Scheduled",
              render: (r) => r.scheduledDate,
            },
            {
              key: "gross",
              header: locale === "ar" ? "إجمالي" : "Gross",
              render: (r) => formatAed(r.grossBenefit),
            },
            {
              key: "ded",
              header: locale === "ar" ? "استقطاعات" : "Deductions",
              render: (r) =>
                r.deductions > 0 ? `−${formatAed(r.deductions)}` : "—",
            },
            {
              key: "net",
              header: locale === "ar" ? "صافي" : "Net",
              render: (r) => formatAed(r.netAmount),
            },
            {
              key: "status",
              header: locale === "ar" ? "الحالة" : "Status",
              render: (r) => r.status,
            },
            {
              key: "paid",
              header: locale === "ar" ? "الدفع" : "Payment date",
              render: (r) => r.paymentDate ?? "—",
            },
          ]}
          rows={cycles}
          getRowKey={(r) => r.id}
        />
        </DetailTableAccordion>
      );
    }
    return null;
  };

  const payPanels = Object.fromEntries(
    payTabs.map((tab) => [tab.id, renderPayPanel(tab.id as PaySub)]),
  );

  return (
    <DetailLinedTabs
      tabs={payTabs}
      active={paySub}
      onChange={(id) => setPaySub(id as PaySub)}
      ariaLabel={tDetail("subTabsAria")}
      layout={layout}
      panels={layout === "stacked" ? payPanels : undefined}
    >
      {layout === "tabbed" ? renderPayPanel(paySub) : null}
    </DetailLinedTabs>
  );
}