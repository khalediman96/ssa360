import type {
  TimelineEvent,
  TimelineEventCategory,
} from '@/types/360.types';
import {
  parseTimelineDate,
  timelineDateInRange,
} from '@/lib/utils/timeline-date';

export type TimelineSortOrder = 'desc' | 'asc';

export const TIMELINE_FILTER_CATEGORIES = [
  'ALL',
  'APPLICATION',
  'COC',
  'ELIGIBILITY',
  'BENEFIT',
  'EMPOWERMENT',
  'COMPLIANCE',
  'VISIT',
] as const;

export type TimelineFilterCategory = (typeof TIMELINE_FILTER_CATEGORIES)[number];

/** Map PAYMENT events into Benefit/Financial filter bucket. */
export function timelineCategoryMatchesFilter(
  eventCategory: TimelineEventCategory,
  filter: TimelineFilterCategory,
): boolean {
  if (filter === 'ALL') return true;
  if (filter === 'BENEFIT') {
    return eventCategory === 'BENEFIT' || eventCategory === 'PAYMENT';
  }
  return eventCategory === filter;
}

export function parseTimelineTimestamp(date: string, timestamp?: string): number {
  const base = parseTimelineDate(date);
  if (!base) return 0;
  const t = timestamp?.trim();
  if (!t) return base.getTime();
  const m = t.match(/^(\d{1,2}):(\d{2})/);
  if (!m) return base.getTime();
  const copy = new Date(base);
  copy.setHours(+m[1], +m[2], 0, 0);
  return copy.getTime();
}

export function compareTimelineEvents(
  a: TimelineEvent,
  b: TimelineEvent,
  order: TimelineSortOrder,
): number {
  const ta = parseTimelineTimestamp(a.date, a.timestamp);
  const tb = parseTimelineTimestamp(b.date, b.timestamp);
  const diff = ta - tb;
  if (diff !== 0) return order === 'desc' ? -diff : diff;
  return a.id.localeCompare(b.id);
}

export function sortTimelineEvents(
  events: TimelineEvent[],
  order: TimelineSortOrder,
): TimelineEvent[] {
  return [...events].sort((a, b) => compareTimelineEvents(a, b, order));
}

export function filterTimelineEvents(
  events: TimelineEvent[],
  options: {
    categories: TimelineFilterCategory[];
    fromDate?: string;
    toDate?: string;
  },
): TimelineEvent[] {
  const { categories, fromDate, toDate } = options;
  const useAll =
    categories.length === 0 || categories.includes('ALL');

  return events.filter((e) => {
    if (!useAll) {
      const match = categories.some((cat) =>
        timelineCategoryMatchesFilter(e.category, cat),
      );
      if (!match) return false;
    }
    if (!timelineDateInRange(e.date, fromDate, toDate)) return false;
    return true;
  });
}

/** ssa-skills `badge-status-label` variant per timeline category. */
export type TimelineCategorySsaBadgeVariant =
  | 'pending'
  | 'verified'
  | 'cancelled'
  | 'returned'
  | 'awaiting'
  | 'agenda'
  | 'neutral';

export function timelineCategorySsaBadgeVariant(
  category: TimelineEventCategory,
): TimelineCategorySsaBadgeVariant {
  switch (category) {
    case 'APPLICATION':
      return 'verified';
    case 'COC':
      return 'returned';
    case 'ELIGIBILITY':
      return 'awaiting';
    case 'BENEFIT':
    case 'PAYMENT':
      return 'verified';
    case 'EMPOWERMENT':
      return 'agenda';
    case 'COMPLIANCE':
      return 'pending';
    case 'VISIT':
      return 'neutral';
    default:
      return 'neutral';
  }
}

/** @deprecated Use `timelineCategorySsaBadgeVariant` with `Badge` or `ssa-badge` classes. */
export function timelineCategoryBadgeClass(
  category: TimelineEventCategory,
): string {
  const variant = timelineCategorySsaBadgeVariant(category);
  return `ssa-badge ssa-badge--${variant}`;
}