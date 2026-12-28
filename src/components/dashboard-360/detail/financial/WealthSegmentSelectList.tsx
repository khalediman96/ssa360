"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import type { WealthCategoryId } from "@/lib/360/wealth-category-composition";
import { formatAed } from "@/lib/utils/formatters";
import { wrapAedDisplay } from "@/components/ui/AedDisplay";
import { cn } from "@/lib/utils/cn";
import {
  HorizontalChevronScroller,
  type HorizontalChevronScrollerHandle,
} from "@/components/dashboard-360/detail/HorizontalChevronScroller";

export type WealthSegmentChip = {
  id: WealthCategoryId;
  title: string;
  subtitle: string;
  displayMode: "count" | "money";
  count?: number;
  amount: number;
  statusClass: string;
};

export function WealthSegmentSelectList({
  segments,
  selectedId,
  onSelect,
}: {
  segments: WealthSegmentChip[];
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  const t = useTranslations("detail.financial");
  const tTabs = useTranslations("tabs");
  const scrollerRef = useRef<HorizontalChevronScrollerHandle>(null);

  useEffect(() => {
    if (!selectedId) return;
    scrollerRef.current?.scrollChildIntoView(selectedId);
  }, [selectedId, segments.length]);

  if (!segments.length) return null;

  const useFullWidthGrid = segments.length <= 8;

  const renderCard = (s: WealthSegmentChip) => {
    const active = selectedId === s.id;
    return (
      <button
        key={s.id}
        type="button"
        data-scroll-id={s.id}
        className={cn(
          "executive-payment-timeline__card",
          active && "is-active",
        )}
        aria-current={active ? "true" : undefined}
        onClick={() => onSelect(s.id)}
      >
        <span className="executive-payment-timeline__month">{s.title}</span>
        {s.subtitle ? (
          <span className="executive-payment-timeline__year">{s.subtitle}</span>
        ) : null}
        <span
          className={cn(
            "executive-payment-timeline__status",
            s.statusClass,
          )}
          aria-hidden
        />
        <span className="executive-payment-timeline__net tabular-nums">
          {s.displayMode === "count"
            ? s.count ?? 0
            : wrapAedDisplay(formatAed(s.amount))}
        </span>
      </button>
    );
  };

  return (
    <div className="executive-payment-timeline executive-payment-timeline--wealth-fill">
      <p className="executive-payment-timeline__label">{t("wealthSegmentRailLabel")}</p>
      {useFullWidthGrid ? (
        <div
          className="executive-wealth-segment-grid"
          role="tablist"
          aria-label={t("wealthSegmentListAria")}
          style={
            {
              "--wealth-segment-cols": String(segments.length),
            } as CSSProperties
          }
        >
          {segments.map((s) => renderCard(s))}
        </div>
      ) : (
        <HorizontalChevronScroller
          ref={scrollerRef}
          className="executive-payment-timeline__scroller executive-h-scroller--chips executive-h-scroller--wealth-wide"
          viewportClassName="executive-payment-timeline__viewport"
          ariaLabel={t("wealthSegmentListAria")}
          backLabel={tTabs("scrollTabsBack")}
          forwardLabel={tTabs("scrollTabsForward")}
          scrollStepPx={220}
        >
          {segments.map((s) => renderCard(s))}
        </HorizontalChevronScroller>
      )}
    </div>
  );
}