"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { MilestoneStep } from "@/types/360.types";
import { ExecutiveOverflowScroller } from "@/components/dashboard-360/detail/ExecutiveOverflowScroller";
import { milestoneStepIcon } from "@/lib/360/milestone-step-icon";
import { pickLocalized } from "@/lib/utils/localized";
import { cn } from "@/lib/utils/cn";
import { DetailEmptyState } from "@/components/ui/EmptyState";

function useRevealOnScroll() {
  const ref = useRef<HTMLLIElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0.12 },
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  return { ref, visible };
}

function MilestoneTimelineItem({
  step,
  index,
  isLast,
  locale,
}: {
  step: MilestoneStep;
  index: number;
  isLast: boolean;
  locale: string;
}) {
  const { ref, visible } = useRevealOnScroll();
  const label = pickLocalized(step.label, locale);
  const isCurrent = Boolean(step.isCurrent);
  const tone = (index % 3) + 1;
  const Icon = milestoneStepIcon(step, index, locale);

  return (
    <li
      ref={ref}
      className={cn(
        "executive-milestone-timeline__item",
        `executive-milestone-timeline__item--tone${tone}`,
        visible && "is-visible",
        isCurrent && "is-current",
        isLast && "is-last",
      )}
    >
      <span className="executive-milestone-timeline__marker" aria-hidden />
      <article className="executive-milestone-timeline__event">
        <div className="executive-milestone-timeline__icon">
          <Icon
            className="executive-milestone-timeline__icon-svg"
            strokeWidth={1.75}
            aria-hidden
          />
          <time
            className="executive-milestone-timeline__date"
            dateTime={step.date}
          >
            {step.date}
          </time>
        </div>
        <div className="executive-milestone-timeline__content">
          <h3 className="executive-milestone-timeline__title">{label}</h3>
          {step.description ? (
            <p className="executive-milestone-timeline__description">
              {pickLocalized(step.description, locale)}
            </p>
          ) : null}
          {isCurrent ? (
            <p className="executive-milestone-timeline__badge">
              {locale === "ar" ? "المرحلة الحالية" : "Current"}
            </p>
          ) : null}
        </div>
      </article>
    </li>
  );
}

export function ExecutiveMilestoneTimeline({
  steps,
  locale,
  className,
  title,
  subtitle,
}: {
  steps: MilestoneStep[];
  locale: string;
  className?: string;
  title?: string;
  subtitle?: string;
}) {
  const tTabs = useTranslations("tabs");
  const tEmpty = useTranslations("detail.empty");

  if (!steps.length) {
    return (
      <DetailEmptyState message={tEmpty("noMilestones")} icon="timeline" />
    );
  }

  const currentIdx = steps.findIndex((s) => s.isCurrent);
  const progress =
    currentIdx >= 0 ? ((currentIdx + 0.5) / steps.length) * 100 : 100;

  return (
    <div
      className={cn(
        "executive-milestone-timeline executive-milestone-timeline--vertical",
        className,
      )}
      style={
        {
          "--milestone-progress": String(
            Math.min(1, Math.max(0, progress / 100)),
          ),
        } as React.CSSProperties
      }
    >
      {title ? (
        <header className="executive-milestone-timeline__header">
          <h2 className="executive-milestone-timeline__heading">{title}</h2>
          {subtitle ? (
            <p className="executive-detail-hint text-sm">{subtitle}</p>
          ) : null}
        </header>
      ) : null}

      <ExecutiveOverflowScroller
        axes="y"
        className="executive-milestone-timeline__scroller"
        viewportClassName="executive-milestone-timeline__viewport executive-milestone-timeline__viewport--vertical"
        ariaLabel={title ?? "Milestone timeline"}
        backLabel={tTabs("scrollTabsBack")}
        forwardLabel={tTabs("scrollTabsForward")}
        flushContent
      >
        <ol className="executive-milestone-timeline__list">
          {steps.map((step, index) => (
            <MilestoneTimelineItem
              key={step.id}
              step={step}
              index={index}
              isLast={index === steps.length - 1}
              locale={locale}
            />
          ))}
        </ol>
      </ExecutiveOverflowScroller>
    </div>
  );
}