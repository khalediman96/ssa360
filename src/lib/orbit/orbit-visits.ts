import type { TimelineEvent } from "@/types/360.types";
import { pickLocalized } from "@/lib/utils/localized";

export function isVisitTimelineEvent(event: TimelineEvent): boolean {
  if (event.category === "VISIT") return true;
  const en = event.eventTitle.en.toLowerCase();
  const ar = event.eventTitle.ar;
  return en.includes("visit") || en.includes("home visit") || ar.includes("زيارة");
}

export function collectVisitEvents(
  events: TimelineEvent[],
): TimelineEvent[] {
  const visits = events.filter(isVisitTimelineEvent);
  return visits.sort((a, b) => {
    const aUp = /upcoming|scheduled|قادمة|مجدولة/i.test(a.eventTitle.en);
    const bUp = /upcoming|scheduled|قادمة|مجدولة/i.test(b.eventTitle.en);
    if (aUp !== bUp) return aUp ? -1 : 1;
    return 0;
  });
}

export function buildVisitDetailRows(
  visits: TimelineEvent[],
  locale: string,
): { label: string; value: string }[] {
  if (visits.length === 0) return [];

  const completed = visits.filter(
    (v) => !/upcoming|scheduled|مجدولة|قادمة/i.test(v.eventTitle.en),
  ).length;
  const upcoming = visits.find((v) =>
    /upcoming|scheduled|مجدولة|قادمة/i.test(v.eventTitle.en),
  );
  const followUp = visits.find((v) =>
    /follow|متابعة/i.test(`${v.eventTitle.en} ${pickLocalized(v.eventTitle, locale)}`),
  );

  const rows: { label: string; value: string }[] = [
    {
      label: locale === "ar" ? "مكتملة" : "Completed",
      value: String(completed),
    },
  ];

  if (upcoming) {
    rows.push({
      label: locale === "ar" ? "الزيارة القادمة" : "Upcoming visit",
      value: upcoming.date,
    });
  }

  if (followUp) {
    rows.push({
      label: locale === "ar" ? "بحاجة لمتابعة" : "Follow-up required",
      value: followUp.date,
    });
  }

  rows.push({
    label: locale === "ar" ? "الجهة" : "Agency",
    value: locale === "ar" ? "شؤون المستفيدين" : "Beneficiary Affairs",
  });

  for (const v of visits.slice(0, 3)) {
    rows.push({
      label: v.date,
      value: pickLocalized(v.eventTitle, locale),
    });
  }

  return rows;
}

export function visitOrbitHeadline(
  visits: TimelineEvent[],
  locale: string,
  labels: { none: string; upcoming: string; completed: string; total: (n: number) => string },
): string {
  if (visits.length === 0) return labels.none;
  const upcoming = visits.find((v) =>
    /upcoming|scheduled|مجدولة|قادمة/i.test(
      `${v.eventTitle.en} ${v.newStatus ?? ""} ${pickLocalized(v.eventTitle, locale)}`,
    ),
  );
  if (upcoming) {
    return `${labels.upcoming} · ${upcoming.date}`;
  }
  const latest = visits[0];
  return latest
    ? `${labels.completed} · ${latest.date}`
  : labels.total(visits.length);
}