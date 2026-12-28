"use client";

import { useLocale, useTranslations } from "next-intl";
import { KpiMetricTile } from "@/components/ui/KpiMetricTile";
import type { Individual360Record, Household360Record } from "@/types/360.types";
import { formatAed } from "@/lib/utils/formatters";
import { buildHouseholdExecutiveKpis } from "@/lib/dashboard/executive-household-kpis";
import { HorizontalChevronScroller } from "@/components/dashboard-360/detail/HorizontalChevronScroller";
import { cn } from "@/lib/utils/cn";
import { eligibilityStatusLabel } from "@/lib/360/eligibility-display";

export function ExecutiveKpiStrip({
  record,
  variant,
  locale: localeProp,
}: {
  record: Individual360Record | Household360Record;
  variant: "individual" | "household";
  locale?: string;
}) {
  const t = useTranslations("tabs");
  const tOrbit = useTranslations("orbit");
  const defaultLocale = useLocale();
  const locale = localeProp ?? defaultLocale;

  if (variant === "household") {
    const items = buildHouseholdExecutiveKpis(
      record as Household360Record,
      locale,
    );
    const chipMin =
      locale === "ar" ? "min-w-[14.5rem]" : "min-w-[12.25rem]";

    return (
      <section aria-label="Executive KPI strip">
        <HorizontalChevronScroller
          className="executive-h-scroller--chips"
          backLabel={t("scrollTabsBack")}
          forwardLabel={t("scrollTabsForward")}
          viewportClassName="flex flex-nowrap gap-2 pb-1"
        >
          {items.map((kpi) => (
            <div key={kpi.label} className={cn("shrink-0", chipMin)}>
              <KpiMetricTile
                label={kpi.label}
                value={kpi.value}
                hint={kpi.hint}
                status={kpi.status}
              />
            </div>
          ))}
        </HorizontalChevronScroller>
      </section>
    );
  }

  const ind = record as Individual360Record;
  const eligibility = ind.eligibility;
  const benefitAmount = ind.benefits.householdLevel.netPayableBenefit;
  const income = ind.income.totalMonthlyIncome;

  const items = [
    {
      label: tOrbit("nodes.eligibilityCard"),
      value: eligibilityStatusLabel(eligibility.status, locale),
      status: "active" as const,
    },
    {
      label: tOrbit("kpiNetBenefit"),
      value: formatAed(benefitAmount),
      status: "active" as const,
    },
    {
      label: tOrbit("kpiIncome"),
      value: formatAed(income),
      status: "amber" as const,
    },
  ];

  return (
    <section aria-label="Executive KPI strip">
      <HorizontalChevronScroller
        className="executive-h-scroller--chips"
        backLabel={t("scrollTabsBack")}
        forwardLabel={t("scrollTabsForward")}
        viewportClassName="flex flex-nowrap gap-2 pb-1"
      >
        {items.map((kpi) => (
          <div
            key={kpi.label}
            className={cn(
              "shrink-0",
              locale === "ar" ? "min-w-[12.25rem]" : "min-w-[11rem]",
            )}
          >
            <KpiMetricTile
              label={kpi.label}
              value={kpi.value}
              status={kpi.status}
            />
          </div>
        ))}
      </HorizontalChevronScroller>
    </section>
  );
}