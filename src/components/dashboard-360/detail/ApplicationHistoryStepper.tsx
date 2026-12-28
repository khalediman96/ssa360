"use client";

import { useMemo, useRef, type RefObject } from "react";
import { timelineMarkerRefAt } from "@/lib/360/timeline-marker-refs";
import { Check } from "lucide-react";
import type { MilestoneStep } from "@/types/360.types";
import { ExecutiveOverflowScroller } from "@/components/dashboard-360/detail/ExecutiveOverflowScroller";
import { ApplicationHistoryTimelineSpine } from "@/components/dashboard-360/detail/ApplicationHistoryTimelineSpine";
import { pickLocalized } from "@/lib/utils/localized";
import { resolveTimelineApplicationVersion } from "@/lib/360/timeline-application-version";
import {
  isPaymentHoldMilestone,
  milestoneStepIcon,
} from "@/lib/360/milestone-step-icon";
import { useTranslations } from "next-intl";
import {
  Timeline,
  TimelineItem,
  type TimelineStatus,
} from "@/components/ui/karaui-timeline";
import { cn } from "@/lib/utils/cn";
import { DetailEmptyState } from "@/components/ui/EmptyState";

const TIMELINE_ITEM_WIDTH =
  "w-[clamp(6.75rem,11vw,9rem)] shrink-0" as const;

function milestoneToStatus(step: MilestoneStep): TimelineStatus {
  if (step.isCurrent) return "current";
  if (step.stepStatus === "upcoming") return "upcoming";
  return "done";
}

function dateToIso(dateStr: string): string | undefined {
  const m = dateStr.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return undefined;
  const d = +m[1];
  const mo = +m[2];
  const y = +m[3];
  return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function MilestoneTimelineItem({
  step,
  locale,
  index,
  statusLabels,
  defaultApplicationVersion,
  variant,
  markerRef,
}: {
  step: MilestoneStep;
  locale: string;
  index: number;
  statusLabels: Record<TimelineStatus, string>;
  defaultApplicationVersion: string;
  variant: "default" | "branch";
  markerRef?: RefObject<HTMLDivElement | null>;
}) {
  const status = milestoneToStatus(step);
  const label = pickLocalized(step.label, locale);
  const version = resolveTimelineApplicationVersion(
    { date: step.date, applicationVersion: step.applicationVersion },
    defaultApplicationVersion,
  );
  const Icon = milestoneStepIcon(step, index, locale);
  const done = status === "done";
  const solidPause = isPaymentHoldMilestone(step, locale);
  const currentIconColor = status === "current" ? "#442b00" : undefined;

  return (
    <TimelineItem
      staggerIndex={index}
      title={label}
      date={step.date}
      dateTime={dateToIso(step.date)}
      description={version}
      status={status}
      statusLabel={status ? statusLabels[status] : undefined}
      icon={
        done ? (
          <Check className="size-3.5" strokeWidth={2.5} aria-hidden />
        ) : (
          <Icon
            className={cn(
              "size-3.5",
              solidPause && "application-history-timeline__marker-icon--solid",
              status === "current" &&
                "application-history-timeline__marker-icon--current",
            )}
            fill={
              solidPause
                ? (currentIconColor ?? "currentColor")
                : "none"
            }
            stroke={solidPause ? "none" : currentIconColor}
            strokeWidth={solidPause ? 0 : status === "current" ? 2.5 : 1.75}
            color={solidPause ? currentIconColor : currentIconColor}
            aria-hidden
          />
        )
      }
      markerRef={markerRef}
      className={cn(variant === "branch" && "application-history-timeline__branch-item")}
    />
  );
}

export function ApplicationHistoryStepper({
  steps,
  locale,
  defaultApplicationVersion = "v4",
}: {
  steps: MilestoneStep[];
  locale: string;
  defaultApplicationVersion?: string;
}) {
  const tTabs = useTranslations("tabs");
  const tDetail = useTranslations("detail");
  const scrollRef = useRef<HTMLDivElement>(null);
  const timelineRootRef = useRef<HTMLDivElement>(null);
  const mainMarkerRefCache = useRef<RefObject<HTMLDivElement | null>[]>([]);
  const branchMarkerRefCache = useRef<RefObject<HTMLDivElement | null>[]>([]);

  const { mainSteps, branchSteps, branchStartIndex } = useMemo(() => {
    const main = steps.filter((s) => s.lane !== "branch");
    const branch = steps.filter((s) => s.lane === "branch");
    const anchorId = branch[0]?.branchAfterStepId;
    const startIdx = anchorId
      ? Math.max(0, main.findIndex((s) => s.id === anchorId))
      : 0;
    return {
      mainSteps: main,
      branchSteps: branch,
      branchStartIndex: startIdx,
    };
  }, [steps]);

  const statusLabels = useMemo(
    (): Record<TimelineStatus, string> => ({
      done: tDetail("applicationHistory.statusCompleted"),
      current: tDetail("applicationHistory.statusCurrent"),
      upcoming: tDetail("applicationHistory.statusUpcoming"),
    }),
    [tDetail],
  );

  const timelineDir = locale === "ar" ? "rtl" : "ltr";

  const { mainMarkerRefObjects, branchMarkerRefObjects } = useMemo(() => {
    mainMarkerRefCache.current.length = mainSteps.length;
    branchMarkerRefCache.current.length = branchSteps.length;
    return {
      mainMarkerRefObjects: mainSteps.map((_, i) =>
        timelineMarkerRefAt(mainMarkerRefCache, i),
      ),
      branchMarkerRefObjects: branchSteps.map((_, i) =>
        timelineMarkerRefAt(branchMarkerRefCache, i),
      ),
    };
  }, [mainSteps.length, branchSteps.length]);

  const tEmpty = useTranslations("detail.empty");

  if (!mainSteps.length) {
    return (
      <DetailEmptyState message={tEmpty("noMilestones")} icon="timeline" />
    );
  }

  return (
    <ExecutiveOverflowScroller
      axes="x"
      className="application-history-timeline__scroller"
      viewportClassName="application-history-timeline__viewport"
      scrollViewportRef={scrollRef}
      ariaLabel={
        locale === "ar" ? "مراحل دورة حياة الطلب" : "Application milestone timeline"
      }
      backLabel={tTabs("scrollTabsBack")}
      forwardLabel={tTabs("scrollTabsForward")}
      flushContent
      viewportProps={{ dir: timelineDir }}
    >
      <div
        ref={timelineRootRef}
        className="application-history-timeline"
        dir={timelineDir}
      >
        <ApplicationHistoryTimelineSpine
          rootRef={timelineRootRef}
          scrollContainerRef={scrollRef}
          mainSteps={mainSteps}
          branchSteps={branchSteps}
          mainMarkerRefObjects={mainMarkerRefObjects}
          branchMarkerRefObjects={branchMarkerRefObjects}
          branchAnchorIndex={branchStartIndex}
        />

        <Timeline
          orientation="horizontal"
          scrollContainer={scrollRef}
          variant="default"
          hideTrack
        >
          {mainSteps.map((step, index) => (
            <MilestoneTimelineItem
              key={step.id}
              step={step}
              locale={locale}
              index={index}
              statusLabels={statusLabels}
              defaultApplicationVersion={defaultApplicationVersion}
              variant="default"
              markerRef={mainMarkerRefObjects[index]}
            />
          ))}
        </Timeline>

        {branchSteps.length ? (
          <Timeline
            orientation="horizontal"
            scrollContainer={scrollRef}
            variant="branch"
            staggerBase={mainSteps.length}
            hideTrack
            className="application-history-timeline__branch-track"
          >
            {Array.from({ length: branchStartIndex }).map((_, i) => (
              <li
                key={`branch-spacer-${i}`}
                className={TIMELINE_ITEM_WIDTH}
                aria-hidden
              />
            ))}
            {branchSteps.map((step, index) => (
              <MilestoneTimelineItem
                key={step.id}
                step={step}
                locale={locale}
                index={index}
                statusLabels={statusLabels}
                defaultApplicationVersion={defaultApplicationVersion}
                variant="branch"
                markerRef={branchMarkerRefObjects[index]}
              />
            ))}
          </Timeline>
        ) : null}
      </div>
    </ExecutiveOverflowScroller>
  );
}