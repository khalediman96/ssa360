import type {
  FundRecoveryCase,
  HouseholdApplicationSummary,
  PaymentHoldRecord,
} from "@/types/360.types";
import { pickLocalized } from "@/lib/utils/localized";
import { formatAed } from "@/lib/utils/formatters";

export function activePaymentHold(
  holds: PaymentHoldRecord[] | undefined,
): PaymentHoldRecord | undefined {
  return holds?.find((h) => h.status === "Active");
}

export function openFundRecoveryCase(
  cases: FundRecoveryCase[] | undefined,
  preferEid?: string,
): FundRecoveryCase | undefined {
  if (!cases?.length) return undefined;
  if (preferEid) {
    const personal = cases.find(
      (c) => c.eid === preferEid && c.remainingAmount > 0,
    );
    if (personal) return personal;
  }
  return cases.find((c) => c.remainingAmount > 0);
}

export function fundRecoveryPercent(caseRow: FundRecoveryCase): number {
  if (caseRow.originalAmount <= 0) return 0;
  return Math.round(
    (caseRow.recoveredAmount / caseRow.originalAmount) * 100,
  );
}

export function paymentHoldSummaryText(
  holds: PaymentHoldRecord[] | undefined,
  summary: HouseholdApplicationSummary | undefined,
  locale: string,
  formatters: {
    none: string;
    paymentHoldLine: (since: string, holdNumber: string) => string;
  },
): string {
  const active = activePaymentHold(holds);
  if (active) {
    return formatters.paymentHoldLine(active.startDate, active.holdNumber);
  }
  if (summary?.paymentHoldSummary) {
    return pickLocalized(summary.paymentHoldSummary, locale);
  }
  return formatters.none;
}

export function fundRecoverySummaryText(
  cases: FundRecoveryCase[] | undefined,
  locale: string,
  formatters: {
    none: string;
    fundRecoveryLine: (amountFormatted: string, caseNumber: string) => string;
  },
  summary?: HouseholdApplicationSummary,
  preferEid?: string,
): string {
  const open = openFundRecoveryCase(cases, preferEid);
  if (open) {
    return formatters.fundRecoveryLine(
      formatAed(open.remainingAmount),
      open.caseNumber,
    );
  }
  if (summary?.fundRecoverySummary) {
    return pickLocalized(summary.fundRecoverySummary, locale);
  }
  return formatters.none;
}

export function fundRecoveryPercentSummaryText(
  cases: FundRecoveryCase[] | undefined,
  formatters: {
    none: string;
    fundRecoveryLine: (amountFormatted: string, percent: number) => string;
  },
  preferEid?: string,
): string {
  const open = openFundRecoveryCase(cases, preferEid);
  if (!open) return formatters.none;
  return formatters.fundRecoveryLine(
    formatAed(open.remainingAmount),
    fundRecoveryPercent(open),
  );
}