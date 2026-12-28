"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import type { PaymentCycle } from "@/types/360.types";
import { formatAed } from "@/lib/utils/formatters";
import { wrapAedDisplay } from "@/components/ui/AedDisplay";
import { cn } from "@/lib/utils/cn";
import { Badge } from "@/components/ui/Badge";
import {
  paymentCycleBadgeVariant,
  paymentCycleStatusLabel,
} from "@/lib/360/payment-cycle-status";
import {
  HorizontalChevronScroller,
  type HorizontalChevronScrollerHandle,
} from "@/components/dashboard-360/detail/HorizontalChevronScroller";

function parseCycleLabel(label: string): { month: string; year: string } {
  const parts = label.trim().split(/\s+/);
  return { month: parts[0] ?? label, year: parts[1] ?? "" };
}

export function PaymentCycleSelectList({
  cycles,
  selectedId,
  onSelect,
}: {
  cycles: PaymentCycle[];
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  const t = useTranslations("detail.payments");
  const tTabs = useTranslations("tabs");
  const scrollerRef = useRef<HorizontalChevronScrollerHandle>(null);

  useEffect(() => {
    if (!selectedId) return;
    scrollerRef.current?.scrollChildIntoView(selectedId);
  }, [selectedId, cycles.length]);

  return (
    <div className="executive-payment-timeline">
      <p className="executive-payment-timeline__label">{t("cycleRailLabel")}</p>
      <HorizontalChevronScroller
        ref={scrollerRef}
        className="executive-payment-timeline__scroller executive-h-scroller--chips"
        viewportClassName="executive-payment-timeline__viewport"
        ariaLabel={t("cycleListAria")}
        backLabel={tTabs("scrollTabsBack")}
        forwardLabel={tTabs("scrollTabsForward")}
        scrollStepPx={180}
      >
        {cycles.map((c) => {
          const active = selectedId === c.id;
          const { month, year } = parseCycleLabel(c.cycleLabel);
          return (
            <button
              key={c.id}
              type="button"
              data-scroll-id={c.id}
              className={cn(
                "executive-payment-timeline__card",
                active && "is-active",
              )}
              aria-current={active ? "true" : undefined}
              onClick={() => onSelect(c.id)}
            >
              <span className="executive-payment-timeline__month">{month}</span>
              <span className="executive-payment-timeline__year tabular-nums">
                {year}
              </span>
              <Badge
                variant={paymentCycleBadgeVariant(c.status)}
                className="executive-payment-timeline__status-badge"
              >
                {paymentCycleStatusLabel(c.status, t)}
              </Badge>
              <span className="executive-payment-timeline__net tabular-nums">
                {wrapAedDisplay(formatAed(c.netAmount))}
              </span>
            </button>
          );
        })}
      </HorizontalChevronScroller>
    </div>
  );
}