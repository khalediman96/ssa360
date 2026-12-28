import type { SsaBadgeVariant } from "@/components/ui/Badge";
import type { PaymentCycle } from "@/types/360.types";

/** Maps payment cycle status to ssa-skills `badge-status-label` variants. */
export function paymentCycleBadgeVariant(
  status: PaymentCycle["status"],
): SsaBadgeVariant {
  switch (status) {
    case "Paid":
      return "verified";
    case "OnHold":
      return "awaiting";
    case "Pending":
      return "neutral";
    case "Scheduled":
    default:
      return "agenda";
  }
}

export function paymentCycleStatusLabel(
  status: PaymentCycle["status"],
  t: (key: string) => string,
): string {
  switch (status) {
    case "Paid":
      return t("statusPaid");
    case "OnHold":
      return t("statusOnHold");
    case "Pending":
      return t("statusPending");
    default:
      return t("statusScheduled");
  }
}