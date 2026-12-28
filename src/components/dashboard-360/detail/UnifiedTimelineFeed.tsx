"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import type { TimelineEvent } from "@/types/360.types";
import { Timeline, TimelineItem } from "@/components/ui/karaui-timeline";
import { ExecutiveOverflowScroller } from "@/components/dashboard-360/detail/ExecutiveOverflowScroller";
import { TimelineEventCard } from "@/components/dashboard-360/detail/TimelineEventCard";
import { pickLocalized } from "@/lib/utils/localized";
import { DetailEmptyState } from "@/components/ui/EmptyState";

export function UnifiedTimelineFeed({
  events,
  locale,
  defaultApplicationVersion,
  onReferenceClick,
  scrollLabels,
}: {
  events: TimelineEvent[];
  locale: string;
  defaultApplicationVersion?: string;
  onReferenceClick?: (ev: TimelineEvent) => void;
  scrollLabels: {
    back: string;
    forward: string;
    up: string;
    down: string;
  };
}) {
  const t = useTranslations("detail.timeline");
  const viewportRef = useRef<HTMLDivElement>(null);

  if (events.length === 0) {
    return (
      <DetailEmptyState
        className="executive-timeline-feed__empty"
        message={t("empty")}
        icon="timeline"
      />
    );
  }

  return (
    <ExecutiveOverflowScroller
      axes="x"
      flushContent
      scrollViewportRef={viewportRef}
      scrollStepPx={320}
      className="executive-timeline-feed__scroller executive-timeline-feed__scroller--horizontal"
      viewportClassName="executive-timeline-feed__viewport executive-timeline-feed__viewport--horizontal"
      backLabel={scrollLabels.back}
      forwardLabel={scrollLabels.forward}
      upLabel={scrollLabels.up}
      downLabel={scrollLabels.down}
      ariaLabel={t("feedAria")}
    >
      <Timeline
        orientation="horizontal"
        scrollContainer={viewportRef}
        className="executive-timeline-feed executive-timeline-feed--horizontal"
      >
        {events.map((ev, index) => {
          const when = `${ev.date}${ev.timestamp ? ` · ${ev.timestamp}` : ""}`;
          return (
            <TimelineItem
              key={ev.id}
              status="done"
              staggerIndex={index}
              date={when}
              dateTime={ev.date}
              title={pickLocalized(ev.eventTitle, locale)}
              className="executive-timeline-feed__item executive-timeline-feed__item--card-only"
            >
              <TimelineEventCard
                ev={ev}
                locale={locale}
                defaultApplicationVersion={defaultApplicationVersion}
                onReferenceClick={onReferenceClick}
                showWhen={false}
              />
            </TimelineItem>
          );
        })}
      </Timeline>
    </ExecutiveOverflowScroller>
  );
}