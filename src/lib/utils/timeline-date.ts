export type WeekStartsOn = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type CalendarCell = {
  date: Date;
  inMonth: boolean;
};

/** Format as DD/MM/YYYY for timeline filters and display. */
export function formatTimelineDate(date: Date): string {
  const d = date.getDate().toString().padStart(2, "0");
  const m = (date.getMonth() + 1).toString().padStart(2, "0");
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

export function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Inclusive range between endpoints (order-independent). */
export function isDayInRange(
  day: Date,
  start: Date | null,
  end: Date | null,
): boolean {
  if (!start || !end) return false;
  const t = startOfDay(day).getTime();
  const lo = startOfDay(start).getTime();
  const hi = startOfDay(end).getTime();
  const min = Math.min(lo, hi);
  const max = Math.max(lo, hi);
  return t >= min && t <= max;
}

export function getWeekStartsOn(locale: string): WeekStartsOn {
  if (locale.startsWith("ar")) return 6;
  return 1;
}

/** Six-week grid (Sun–Sat or locale-adjusted) including adjacent-month padding days. */
export function buildMonthGrid(
  year: number,
  month: number,
  weekStartsOn: WeekStartsOn,
): CalendarCell[] {
  const firstOfMonth = new Date(year, month, 1);
  let offset = firstOfMonth.getDay() - weekStartsOn;
  if (offset < 0) offset += 7;
  const start = new Date(year, month, 1 - offset);
  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i += 1) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    cells.push({ date, inMonth: date.getMonth() === month });
  }
  return cells;
}

export function buildMonthRail(
  startYear: number,
  endYear: number,
): { year: number; month: number }[] {
  const items: { year: number; month: number }[] = [];
  for (let y = startYear; y <= endYear; y += 1) {
    for (let m = 0; m < 12; m += 1) {
      items.push({ year: y, month: m });
    }
  }
  return items;
}

/** Parse DD/MM/YYYY or ISO date strings for timeline filtering. */
export function parseTimelineDate(dateStr: string): Date | null {
  const slash = dateStr.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slash) {
    const d = new Date(+slash[3], +slash[2] - 1, +slash[1]);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const iso = new Date(dateStr);
  return Number.isNaN(iso.getTime()) ? null : iso;
}

export function timelineDateInRange(
  eventDate: string,
  from: string | undefined,
  to: string | undefined,
): boolean {
  const d = parseTimelineDate(eventDate);
  if (!d) return true;
  if (from) {
    const fromD = parseTimelineDate(from);
    if (fromD && d < fromD) return false;
  }
  if (to) {
    const toD = parseTimelineDate(to);
    if (toD) {
      const end = new Date(toD);
      end.setHours(23, 59, 59, 999);
      if (d > end) return false;
    }
  }
  return true;
}