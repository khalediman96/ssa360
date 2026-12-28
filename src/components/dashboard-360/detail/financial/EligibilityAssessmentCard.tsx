"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { EligibilityAssessment } from "@/types/360.types";
import { DetailTableAccordion } from "@/components/dashboard-360/detail/DetailTableAccordion";
import { KvList, KvListColumns } from "@/components/dashboard-360/detail/KvList";
import { formatAed } from "@/lib/utils/formatters";
import { pickLocalized } from "@/lib/utils/localized";
import { eligibilityStatusLabel } from "@/lib/360/eligibility-display";

export function EligibilityAssessmentCard({
  eligibility,
  locale,
  incomeForComparison,
}: {
  eligibility: EligibilityAssessment;
  locale: string;
  /** Income figure shown in “income vs threshold” (household calculated or individual used). */
  incomeForComparison?: number;
}) {
  const t = useTranslations("detail.financial");
  const income =
    incomeForComparison ?? eligibility.totalCalculatedIncome;
  const vsThreshold = `${formatAed(income)} / ${formatAed(eligibility.eligibilityThreshold)}`;

  const metadataItems: { label: string; value: ReactNode }[] = [
    {
      label: t("status"),
      value: eligibilityStatusLabel(eligibility.status, locale),
    },
    { label: t("assessmentDate"), value: eligibility.assessmentDate },
    { label: t("assessmentVersion"), value: eligibility.assessmentVersion },
    { label: t("effectiveDate"), value: eligibility.effectiveDate },
    { label: t("householdSize"), value: String(eligibility.householdSize) },
    {
      label: t("outcome"),
      value: pickLocalized(eligibility.outcome, locale),
    },
  ];

  const thresholdItems: { label: string; value: ReactNode }[] = [
    {
      label: t("supportLine"),
      value: pickLocalized(eligibility.supportLine, locale),
    },
    {
      label: t("supportLineThreshold"),
      value: formatAed(eligibility.eligibilityThreshold),
    },
    { label: t("incomeVsThreshold"), value: vsThreshold },
  ];

  if (
    eligibility.status === "Not Eligible" &&
    eligibility.ineligibilityReasons?.length
  ) {
    thresholdItems.push({
      label: t("ineligibilityReasons"),
      value: (
        <ul className="list-inside list-disc text-sm">
          {eligibility.ineligibilityReasons.map((r) => (
            <li key={r.en}>{pickLocalized(r, locale)}</li>
          ))}
        </ul>
      ),
    });
  }

  return (
    <DetailTableAccordion title={t("eligibilityTitle")}>
      <div className="executive-detail-kv-grid">
        <KvList items={metadataItems} />
        <KvList items={thresholdItems} />
      </div>
    </DetailTableAccordion>
  );
}