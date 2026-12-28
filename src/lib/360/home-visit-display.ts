import type {
  HomeVisitRecord,
  HomeVisitStatus,
  HousingVerification,
  VisitSlaStatus,
} from '@/types/360.types';

export type VisitStatusFilter =
  | 'all'
  | 'completed'
  | 'scheduled'
  | 'overdue'
  | 'cancelled';

export function visitMatchesStatusFilter(
  status: HomeVisitStatus,
  filter: VisitStatusFilter,
): boolean {
  if (filter === 'all') return true;
  if (filter === 'completed') return status === 'Completed';
  if (filter === 'scheduled') {
    return status === 'Scheduled' || status === 'Pending';
  }
  if (filter === 'overdue') return status === 'Overdue';
  if (filter === 'cancelled') return status === 'Cancelled';
  return true;
}

export function displayVisitId(visit: HomeVisitRecord): string {
  return visit.visitId || visit.id;
}

export function resolveActualVisitDate(visit: HomeVisitRecord): string | undefined {
  return visit.actualVisitDate ?? visit.completedOn;
}

/** Status dot on payment-style visit rail chips. */
export function visitStatusTimelineDotClass(status: HomeVisitStatus): string {
  switch (status) {
    case 'Completed':
      return 'executive-payment-timeline__status--paid';
    case 'Scheduled':
      return 'executive-payment-timeline__status--scheduled';
    case 'Pending':
      return 'executive-payment-timeline__status--pending';
    case 'Overdue':
      return 'executive-payment-timeline__status--visit-overdue';
    case 'Cancelled':
      return 'executive-payment-timeline__status--visit-cancelled';
    default:
      return 'executive-payment-timeline__status--scheduled';
  }
}

export function visitStatusClass(status: HomeVisitStatus): string {
  switch (status) {
    case 'Completed':
      return 'executive-visit-status--completed';
    case 'Scheduled':
      return 'executive-visit-status--scheduled';
    case 'Pending':
      return 'executive-visit-status--pending';
    case 'Overdue':
      return 'executive-visit-status--overdue';
    case 'Cancelled':
      return 'executive-visit-status--cancelled';
    default:
      return 'executive-visit-status--scheduled';
  }
}

export function visitSlaClass(sla: VisitSlaStatus): string {
  switch (sla) {
    case 'OnTrack':
      return 'executive-visit-sla--on-track';
    case 'DueSoon':
      return 'executive-visit-sla--due-soon';
    case 'Overdue':
      return 'executive-visit-sla--overdue';
    default:
      return 'executive-visit-sla--na';
  }
}

export function housingVerificationClass(
  value: HousingVerification,
): string {
  switch (value) {
    case 'Verified':
      return 'executive-visit-housing--verified';
    case 'DiscrepancyFound':
      return 'executive-visit-housing--discrepancy';
    case 'FurtherReviewNeeded':
      return 'executive-visit-housing--review';
    default:
      return '';
  }
}