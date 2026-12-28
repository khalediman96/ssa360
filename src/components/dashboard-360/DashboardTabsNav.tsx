"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { INDIVIDUAL_TAB_IDS } from "@/lib/360/individual-detail-tabs";
import { cn } from "@/lib/utils/cn";
import {
  HorizontalChevronScroller,
  type HorizontalChevronScrollerHandle,
} from "@/components/dashboard-360/detail/HorizontalChevronScroller";
import { useRef } from "react";

export const TAB_IDS = [
  "overview",
  "appHousehold",
  "financials",
  "payments",
  "visits",
  "empowerment",
  "casesCompliance",
  "timeline",
] as const;

export type TabId = (typeof TAB_IDS)[number];

export function DashboardTabsNav({
  active,
  onChange,
  variant = "household",
}: {
  active: TabId;
  onChange: (tab: TabId) => void;
  variant?: "individual" | "household";
}) {
  const t = useTranslations(variant === "individual" ? "tabsIndividual" : "tabs");
  const scrollerRef = useRef<HorizontalChevronScrollerHandle>(null);

  useEffect(() => {
    scrollerRef.current?.scrollChildIntoView(`executive-tab-${active}`);
  }, [active]);

  return (
    <HorizontalChevronScroller
      ref={scrollerRef}
      className="executive-tabs-scroller"
      backLabel={t("scrollTabsBack")}
      forwardLabel={t("scrollTabsForward")}
      viewportClassName="executive-tabs-scroller__viewport executive-tabs-nav"
      viewportProps={{
        role: "tablist",
        "aria-label": t("navAria"),
      }}
    >
      {(variant === "individual" ? INDIVIDUAL_TAB_IDS : TAB_IDS).map((id) => (
        <button
          key={id}
          id={`executive-tab-${id}`}
          type="button"
          data-scroll-id={`executive-tab-${id}`}
          role="tab"
          aria-selected={active === id}
          aria-controls="executive-tab-panel"
          onClick={() => onChange(id)}
          className={cn(
            "executive-tabs-nav__tab rounded-lg px-3 py-2 text-sm font-medium transition",
            active === id
              ? "bg-[var(--ssa-primary)] text-white"
              : "text-[var(--ssa-earth)] hover:bg-[var(--accent-primary-subtle)]",
          )}
        >
          {t(id)}
        </button>
      ))}
    </HorizontalChevronScroller>
  );
}