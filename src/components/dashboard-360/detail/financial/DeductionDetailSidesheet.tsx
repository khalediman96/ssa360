"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { DeductionItem } from "@/types/360.types";
import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";
import { ExecutiveDetailSidesheet } from "@/components/dashboard-360/detail/ExecutiveDetailSidesheet";
import { DetailFieldGroupCard } from "@/components/dashboard-360/detail/DetailFieldGroupCard";
import { MemberTableChip } from "@/components/dashboard-360/detail/MemberTableChip";
import { formatAed } from "@/lib/utils/formatters";
import { pickLocalized } from "@/lib/utils/localized";
import { wrapAedDisplay } from "@/components/ui/AedDisplay";

export function DeductionDetailSidesheet({
  deduction,
  open,
  onClose,
  locale,
  onNavigateTab,
}: {
  deduction: DeductionItem | null;
  open: boolean;
  onClose: () => void;
  locale: string;
  onNavigateTab?: (tab: TabId, subTab?: string) => void;
}) {
  const t = useTranslations("detail.financial");
  if (!deduction) return null;

  const relatedNode: ReactNode =
    onNavigateTab && deduction.relatedReference.startsWith("CMP-") ? (
      <button
        type="button"
        className="executive-detail-reference-link tabular-nums"
        onClick={() => onNavigateTab("casesCompliance", "cases")}
      >
        {deduction.relatedReference}
      </button>
    ) : (
      <span className="tabular-nums">{deduction.relatedReference}</span>
    );

  const statusChip = (
    <MemberTableChip tone={deduction.isActive ? "positive" : "neutral"}>
      {deduction.isActive ? t("active") : t("inactive")}
    </MemberTableChip>
  );

  return (
    <ExecutiveDetailSidesheet
      open={open}
      onClose={onClose}
      primaryCloseFooter
      title={t("deductionDetailTitle")}
      subtitle={deduction.deductionId}
    >
      <div className="executive-detail-sidesheet-fields">
        <DetailFieldGroupCard
          title={t("deductionGroupOverview")}
          trailing={statusChip}
          items={[
            {
              label: t("deductionId"),
              value: <span className="tabular-nums">{deduction.deductionId}</span>,
            },
            {
              label: t("deductionType"),
              value: pickLocalized(deduction.deductionType, locale),
            },
            {
              label: t("deductionReason"),
              value: pickLocalized(deduction.deductionReason, locale),
            },
          ]}
        />
        <DetailFieldGroupCard
          title={t("deductionGroupAmounts")}
          items={[
            {
              label: t("originalAmount"),
              value: wrapAedDisplay(formatAed(deduction.originalAmount)),
            },
            {
              label: t("remainingAmount"),
              value: wrapAedDisplay(formatAed(deduction.remainingAmount)),
            },
            {
              label: t("monthlyDeduction"),
              value: wrapAedDisplay(formatAed(deduction.monthlyDeduction)),
            },
          ]}
        />
        <DetailFieldGroupCard
          title={t("deductionGroupSchedule")}
          items={[
            { label: t("startDate"), value: deduction.startDate },
            { label: t("expectedEndDate"), value: deduction.expectedEndDate },
            { label: t("relatedReference"), value: relatedNode },
          ]}
        />
      </div>
    </ExecutiveDetailSidesheet>
  );
}