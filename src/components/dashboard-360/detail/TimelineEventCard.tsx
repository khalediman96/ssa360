"use client";

import { useTranslations } from "next-intl";
import type { TimelineEvent } from "@/types/360.types";
import { timelineCategorySsaBadgeVariant } from "@/lib/360/timeline-display";
import { resolveTimelineApplicationVersion } from "@/lib/360/timeline-application-version";
import { pickLocalized } from "@/lib/utils/localized";
import { DirhamAmount } from "@/components/ui/DirhamAmount";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils/cn";

export function TimelineEventCard({
  ev,
  locale,
  defaultApplicationVersion,
  onReferenceClick,
  showWhen = true,
}: {
  ev: TimelineEvent;
  locale: string;
  defaultApplicationVersion?: string;
  onReferenceClick?: (ev: TimelineEvent) => void;
  showWhen?: boolean;
}) {
  const t = useTranslations("detail.timeline");
  const tCat = useTranslations("detail.timeline.categories");

  const title = pickLocalized(ev.eventTitle, locale);
  const summary = ev.summary
    ? pickLocalized(ev.summary, locale)
    : ev.reason
      ? pickLocalized(ev.reason, locale)
      : null;
  const version = resolveTimelineApplicationVersion(
    ev,
    defaultApplicationVersion ?? "v4",
  );
  const performedBy = ev.performedBy
    ? pickLocalized(ev.performedBy, locale)
    : null;
  const hasFinancial =
    ev.financialBefore != null || ev.financialAfter != null;
  const hasStatus = Boolean(ev.oldStatus || ev.newStatus);

  return (
    <article className="executive-timeline-event">
      <div
        className={cn(
          "executive-timeline-event__head",
          !showWhen && "executive-timeline-event__head--badge-only",
        )}
      >
        <Badge
          variant={timelineCategorySsaBadgeVariant(ev.category)}
          className="executive-timeline-event__category-badge"
        >
          {tCat(ev.category)}
        </Badge>
        {showWhen ? (
          <time
            className="executive-timeline-event__when tabular-nums"
            dateTime={ev.date}
          >
            {ev.date}
            {ev.timestamp ? ` · ${ev.timestamp}` : ""}
          </time>
        ) : null}
      </div>
      <h4 className="executive-timeline-event__title">{title}</h4>
      {summary ? (
        <p className="executive-timeline-event__summary">{summary}</p>
      ) : null}
      {hasStatus ? (
        <p className="executive-timeline-event__impact">
          <span className="executive-timeline-event__impact-label">
            {t("impactStatus")}:
          </span>
          <span className="executive-timeline-event__impact-badges">
            {ev.oldStatus ? (
              <Badge variant="cancelled" className="executive-timeline-event__impact-badge">
                {ev.oldStatus}
              </Badge>
            ) : null}
            {ev.oldStatus && ev.newStatus ? (
              <span className="executive-timeline-event__arrow" aria-hidden>
                →
              </span>
            ) : null}
            {ev.newStatus ? (
              <Badge variant="verified" className="executive-timeline-event__impact-badge">
                {ev.newStatus}
              </Badge>
            ) : null}
          </span>
        </p>
      ) : null}
      {hasFinancial ? (
        <p className="executive-timeline-event__impact">
          <span className="executive-timeline-event__impact-label">
            {t("impactFinancial")}:
          </span>{" "}
          {ev.financialBefore != null ? (
            <DirhamAmount amount={ev.financialBefore} locale="en-AE" />
          ) : (
            "—"
          )}
          <span className="executive-timeline-event__arrow" aria-hidden>
            {" "}
            →{" "}
          </span>
          {ev.financialAfter != null ? (
            <DirhamAmount amount={ev.financialAfter} locale="en-AE" />
          ) : (
            "—"
          )}
        </p>
      ) : null}
      <footer className="executive-timeline-event__meta">
        {ev.referenceId ? (
          <span className="executive-timeline-event__meta-item">
            <span className="executive-timeline-event__meta-label">
              {t("reference")}:
            </span>{" "}
            {onReferenceClick ? (
              <button
                type="button"
                className="executive-detail-reference-link"
                onClick={() => onReferenceClick(ev)}
              >
                {ev.referenceId}
              </button>
            ) : (
              <span className="font-semibold tabular-nums">{ev.referenceId}</span>
            )}
          </span>
        ) : null}
        <span className="executive-timeline-event__meta-item">
          <span className="executive-timeline-event__meta-label">
            {t("version")}:
          </span>{" "}
          {version}
        </span>
        {ev.sourceSystem ? (
          <span className="executive-timeline-event__meta-item">
            <span className="executive-timeline-event__meta-label">
              {t("source")}:
            </span>{" "}
            {ev.sourceSystem}
          </span>
        ) : null}
        {performedBy ? (
          <span className="executive-timeline-event__meta-item">
            <span className="executive-timeline-event__meta-label">
              {t("performedBy")}:
            </span>{" "}
            {performedBy}
          </span>
        ) : null}
      </footer>
    </article>
  );
}