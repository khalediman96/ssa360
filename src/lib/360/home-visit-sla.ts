import type { HomeVisitRecord, VisitSlaStatus } from '@/types/360.types';

function parseDdMmYyyy(dateStr: string): Date | null {
  const m = dateStr.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]) - 1;
  const year = Number(m[3]);
  const d = new Date(year, month, day);
  if (
    Number.isNaN(d.getTime()) ||
    d.getDate() !== day ||
    d.getMonth() !== month
  ) {
    return null;
  }
  return d;
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Demo reference "today" anchored for stable SLA badges in the UI. */
const DEMO_TODAY = startOfDay(new Date(2026, 10, 18));

function daysBetween(from: Date, to: Date): number {
  const ms = startOfDay(to).getTime() - startOfDay(from).getTime();
  return Math.floor(ms / (24 * 60 * 60 * 1000));
}

export function resolveVisitSlaStatus(
  visit: HomeVisitRecord,
  options?: { referenceDate?: Date },
): VisitSlaStatus {
  if (visit.slaStatus) return visit.slaStatus;

  if (visit.status === 'Completed' || visit.status === 'Cancelled') {
    return 'NotApplicable';
  }

  const policyDays = visit.slaPolicyDays ?? 5;
  const anchorStr =
    visit.procedureAddedDate ?? visit.visitDate;
  const anchor = parseDdMmYyyy(anchorStr);
  if (!anchor) return 'NotApplicable';

  const today = options?.referenceDate
    ? startOfDay(options.referenceDate)
    : DEMO_TODAY;
  const elapsed = daysBetween(anchor, today);

  if (elapsed >= policyDays) return 'Overdue';
  if (elapsed >= policyDays - 1) return 'DueSoon';
  return 'OnTrack';
}

export function countVisitsSlaAtRisk(visits: HomeVisitRecord[]): number {
  return visits.filter((v) => {
    const sla = resolveVisitSlaStatus(v);
    return sla === 'DueSoon' || sla === 'Overdue';
  }).length;
}