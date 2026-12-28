import type {
  HomeVisitRecord,
  Household360Record,
  Individual360Record,
  LocalizedText,
  PaymentCycle,
  PaymentHoldRecord,
  PaymentHistorySummary,
  SharedHouseholdDetailBundle,
} from '@/types/360.types';

export function getPaymentHistory(
  record: Individual360Record | Household360Record,
): PaymentCycle[] {
  return record.paymentHistory ?? [];
}

export function getPaymentHistorySummary(
  record: Individual360Record | Household360Record,
): PaymentHistorySummary | undefined {
  return record.paymentHistorySummary;
}

export function getPaymentHolds(
  record: Individual360Record | Household360Record,
): PaymentHoldRecord[] {
  return record.paymentHolds ?? [];
}

/** Scheduled, on-hold, and pending cycles for hold / forecast tables. */
export function getPaymentCyclesPendingOrHold(
  record: Individual360Record | Household360Record,
): PaymentCycle[] {
  return getPaymentHistory(record).filter((c) =>
    ['OnHold', 'Scheduled', 'Pending'].includes(c.status),
  );
}

export function getHomeVisits(
  record: Individual360Record | Household360Record,
): HomeVisitRecord[] {
  return record.homeVisits ?? [];
}

export type HomeVisitRollupContext = {
  applicationNumber: string;
  householdName: LocalizedText;
  profileAddress?: LocalizedText;
  profileEmirate?: LocalizedText;
  profileRegion?: LocalizedText;
};

export function getHomeVisitRollupContext(
  record: Individual360Record | Household360Record,
): HomeVisitRollupContext {
  if (isHouseholdRecord(record)) {
    return {
      applicationNumber: record.applicationNumber,
      householdName: record.hohName,
      profileAddress: undefined,
      profileEmirate: undefined,
      profileRegion: undefined,
    };
  }
  const active =
    record.applications.find((a) => a.isCurrentActive) ??
    record.applications[0];
  return {
    applicationNumber: active?.applicationNumber ?? '—',
    householdName: record.profile.fullName,
    profileAddress: record.profile.currentAddress,
    profileEmirate: record.profile.emirate,
    profileRegion: record.profile.region,
  };
}

export function isHouseholdRecord(
  record: Individual360Record | Household360Record,
): record is Household360Record {
  return 'applicationNumber' in record && 'members' in record;
}

export function getSupportLineAmount(
  record: Individual360Record | Household360Record,
): number | undefined {
  if (isHouseholdRecord(record)) {
    return record.supportLineAmount;
  }
  const active = record.applications.find((a) => a.isCurrentActive);
  if (!active?.supportLine) return undefined;
  const match = active.supportLine.en.match(/[\d,]+/);
  return match ? Number(match[0].replace(/,/g, '')) : undefined;
}

export type HouseholdDetailExtras = Pick<
  SharedHouseholdDetailBundle,
  | 'memberWealth'
  | 'applicationSummary'
  | 'milestoneSteps'
  | 'statusAuditLog'
  | 'cocImpactByNumber'
  | 'fundRecovery'
>;

export function getHouseholdDetailExtras(
  record: Household360Record,
): Partial<HouseholdDetailExtras> {
  return {
    memberWealth: record.memberWealth,
    applicationSummary: record.applicationSummary,
    milestoneSteps: record.milestoneSteps,
    statusAuditLog: record.statusAuditLog,
    cocImpactByNumber: record.cocImpactByNumber,
    fundRecovery: record.fundRecovery,
  };
}