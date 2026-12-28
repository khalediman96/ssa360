import type { TimelineEvent } from "@/types/360.types";
import { resolveTimelineApplicationVersion } from "@/lib/360/timeline-application-version";
import { formatAed, replaceAedLabel } from "@/lib/utils/formatters";
import { pickLocalized } from "@/lib/utils/localized";
import messages from "@/i18n/messages/en.json";
import messagesAr from "@/i18n/messages/ar.json";
import type { PdfTimelineEntry } from "@/lib/export/executive-360-pdf-types";

function msg(locale: string) {
  return locale === "ar" ? messagesAr : messages;
}

function timelineCategory(locale: string, cat: TimelineEvent["category"]): string {
  const cats = msg(locale).detail.timeline.categories as Record<string, string>;
  return cats[cat] ?? cat;
}

function loc(locale: string, text: { en: string; ar: string }): string {
  return pickLocalized(text, locale);
}

function money(locale: string, amount: number): string {
  return replaceAedLabel(
    formatAed(amount, { locale: locale === "ar" ? "ar-AE" : "en-AE" }),
  );
}

function formatWhen(ev: TimelineEvent): string {
  return ev.timestamp ? `${ev.date} · ${ev.timestamp}` : ev.date;
}

function buildStatusLine(locale: string, ev: TimelineEvent): string | undefined {
  if (!ev.oldStatus && !ev.newStatus) return undefined;
  const t = msg(locale).detail.timeline;
  const label = t.impactStatus;
  const arrow = locale === "ar" ? " ← " : " → ";
  if (ev.oldStatus && ev.newStatus) {
    return `${label}: ${ev.oldStatus}${arrow}${ev.newStatus}`;
  }
  return `${label}: ${ev.oldStatus ?? ev.newStatus ?? "—"}`;
}

function buildFinancialLine(locale: string, ev: TimelineEvent): string | undefined {
  if (ev.financialBefore == null && ev.financialAfter == null) return undefined;
  const t = msg(locale).detail.timeline;
  const label = t.impactFinancial;
  const arrow = locale === "ar" ? " ← " : " → ";
  const before =
    ev.financialBefore != null ? money(locale, ev.financialBefore) : "—";
  const after =
    ev.financialAfter != null ? money(locale, ev.financialAfter) : "—";
  return `${label}: ${before}${arrow}${after}`;
}

function buildMetaParts(
  locale: string,
  ev: TimelineEvent,
  defaultApplicationVersion?: string,
): string[] {
  const t = msg(locale).detail.timeline;
  const parts: string[] = [];
  if (ev.referenceId) {
    parts.push(`${t.reference}: ${ev.referenceId}`);
  }
  const version = resolveTimelineApplicationVersion(
    ev,
    defaultApplicationVersion ?? "v4",
  );
  parts.push(`${t.version}: ${version}`);
  if (ev.sourceSystem) {
    parts.push(`${t.source}: ${ev.sourceSystem}`);
  }
  if (ev.performedBy) {
    parts.push(`${t.performedBy}: ${loc(locale, ev.performedBy)}`);
  }
  return parts;
}

export function mapTimelineEventsToPdf(
  locale: string,
  events: TimelineEvent[],
  options?: { defaultApplicationVersion?: string; sortOrder?: "asc" | "desc" },
): PdfTimelineEntry[] {
  const sortOrder = options?.sortOrder ?? "desc";
  const sorted = [...events].sort((a, b) => {
    const cmp = b.date.localeCompare(a.date);
    return sortOrder === "desc" ? cmp : -cmp;
  });

  return sorted.map((ev) => {
    const summary = ev.summary
      ? loc(locale, ev.summary)
      : ev.reason
        ? loc(locale, ev.reason)
        : undefined;
    const metaParts = buildMetaParts(
      locale,
      ev,
      options?.defaultApplicationVersion,
    );

    return {
      when: formatWhen(ev),
      category: timelineCategory(locale, ev.category),
      title: loc(locale, ev.eventTitle),
      summary,
      statusLine: buildStatusLine(locale, ev),
      financialLine: buildFinancialLine(locale, ev),
      metaLine: metaParts.length ? metaParts.join(" · ") : "—",
    };
  });
}