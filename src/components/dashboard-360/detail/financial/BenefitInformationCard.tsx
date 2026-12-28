"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { BenefitBreakdown } from "@/types/360.types";
import { DetailTableAccordion } from "@/components/dashboard-360/detail/DetailTableAccordion";
import { KvList, KvListColumns } from "@/components/dashboard-360/detail/KvList";
import { DetailGrid } from "@/components/dashboard-360/detail/DetailGrid";
import { formatAed } from "@/lib/utils/formatters";
import { pickLocalized } from "@/lib/utils/localized";

function paymentStatusLabel(
  status: BenefitBreakdown["householdLevel"]["paymentStatus"],
  t: (key: string) => string,
) {
  switch (status) {
    case "Paid":
      return t("paymentStatusPaid");
    case "Suspended":
      return t("paymentStatusSuspended");
    case "Pending":
    default:
      return t("paymentStatusPending");
  }
}

function BenefitSubsection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">
        {title}
      </p>
      {children}
    </div>
  );
}

export function BenefitInformationCard({
  benefits,
  variant,
  locale,
}: {
  benefits: BenefitBreakdown;
  variant: "individual" | "household";
  locale: string;
}) {
  const t = useTranslations("detail.financial");
  const hh = benefits.householdLevel;

  const householdItems = [
    {
      label: t("totalBenefitAmount"),
      value: formatAed(hh.totalBenefitAmount),
    },
    {
      label: t("supportLine"),
      value: pickLocalized(hh.supportLine, locale),
    },
    {
      label: t("totalHouseholdIncome"),
      value: formatAed(hh.totalHouseholdIncome),
    },
    {
      label: t("totalDeductions"),
      value: formatAed(hh.totalDeductions),
    },
    {
      label: t("netPayableBenefit"),
      value: formatAed(hh.netPayableBenefit),
    },
    { label: t("effectiveFrom"), value: hh.effectiveFrom },
    { label: t("effectiveTo"), value: hh.effectiveTo },
    {
      label: t("paymentStatus"),
      value: paymentStatusLabel(hh.paymentStatus, t),
    },
  ];

  const ind = benefits.individualLevel;

  if (variant === "household" || !ind) {
    return (
      <DetailTableAccordion title={t("benefitTitle")}>
        <BenefitSubsection title={t("benefitHouseholdTitle")}>
          <KvListColumns items={householdItems} columns={2} />
        </BenefitSubsection>
      </DetailTableAccordion>
    );
  }

  const individualItems = [
    { label: t("attributedAmount"), value: formatAed(ind.attributedAmount) },
    {
      label: t("benefitComponent"),
      value: pickLocalized(ind.component, locale),
    },
    { label: t("entitlementAmount"), value: formatAed(ind.entitlement) },
    { label: t("deductionAmount"), value: formatAed(ind.deduction) },
    { label: t("netBenefit"), value: formatAed(ind.netBenefit) },
  ];

  return (
    <DetailTableAccordion title={t("benefitTitle")}>
      <DetailGrid>
        <BenefitSubsection title={t("benefitIndividualTitle")}>
          <KvList items={individualItems} />
        </BenefitSubsection>
        <BenefitSubsection title={t("benefitHouseholdTitle")}>
          <KvListColumns items={householdItems} columns={2} />
        </BenefitSubsection>
      </DetailGrid>
    </DetailTableAccordion>
  );
}