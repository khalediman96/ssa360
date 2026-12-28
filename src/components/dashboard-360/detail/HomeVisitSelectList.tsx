"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import type { HomeVisitRecord } from "@/types/360.types";
import { formatCocDisplayDate } from "@/lib/coc/coc-display";
import {
  displayVisitId,
  visitStatusTimelineDotClass,
} from "@/lib/360/home-visit-display";
import { pickLocalized } from "@/lib/utils/localized";
import { cn } from "@/lib/utils/cn";
import {
  HorizontalChevronScroller,
  type HorizontalChevronScrollerHandle,
} from "@/components/dashboard-360/detail/HorizontalChevronScroller";
import { DetailEmptyState } from "@/components/ui/EmptyState";

export function HomeVisitSelectList({
  visits,
  selectedId,
  onSelect,
  locale,
}: {
  visits: HomeVisitRecord[];
  selectedId?: string;
  onSelect: (id: string) => void;
  locale: string;
}) {
  const t = useTranslations("detail.homeVisits");
  const tTabs = useTranslations("tabs");
  const scrollerRef = useRef<HorizontalChevronScrollerHandle>(null);

  useEffect(() => {
    if (!selectedId) return;
    scrollerRef.current?.scrollChildIntoView(selectedId);
  }, [selectedId, visits.length]);

  if (visits.length === 0) {
    return (
      <DetailEmptyState
        message={t("selectHint", { count: 0 })}
        icon="list"
      />
    );
  }

  return (
    <div className="executive-payment-timeline executive-payment-timeline--visits">
      <p className="executive-payment-timeline__label">{t("visitRailLabel")}</p>
      <HorizontalChevronScroller
        ref={scrollerRef}
        className="executive-payment-timeline__scroller executive-h-scroller--chips executive-h-scroller--visits-wide"
        viewportClassName="executive-payment-timeline__viewport"
        ariaLabel={t("listAria")}
        backLabel={tTabs("scrollTabsBack")}
        forwardLabel={tTabs("scrollTabsForward")}
        scrollStepPx={200}
      >
        {visits.map((visit) => {
          const active = selectedId === visit.id;
          return (
            <button
              key={visit.id}
              type="button"
              data-scroll-id={visit.id}
              className={cn(
                "executive-payment-timeline__card executive-visit-timeline__card",
                active && "is-active",
                visit.status === "Overdue" &&
                  "executive-visit-timeline__card--overdue",
                visit.followUpRequired &&
                  "executive-visit-timeline__card--followup",
              )}
              aria-current={active ? "true" : undefined}
              onClick={() => onSelect(visit.id)}
            >
              <span className="executive-payment-timeline__month executive-visit-timeline__id">
                {displayVisitId(visit)}
              </span>
              <span className="executive-payment-timeline__year tabular-nums">
                {formatCocDisplayDate(visit.visitDate, locale)}
              </span>
              <span
                className={cn(
                  "executive-payment-timeline__status",
                  visitStatusTimelineDotClass(visit.status),
                )}
                aria-hidden
              />
              <span className="executive-payment-timeline__net executive-visit-timeline__type">
                {pickLocalized(visit.visitType, locale)}
              </span>
            </button>
          );
        })}
      </HorizontalChevronScroller>
    </div>
  );
}