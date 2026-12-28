import type { CocRecord } from "@/types/360.types";
import { formatAed } from "@/lib/utils/formatters";

export function cocEffectiveDisplay(
  coc: CocRecord,
  locale: string,
): string {
  if (coc.effectiveDate?.trim()) return coc.effectiveDate;
  if (coc.currentStatus === "Open") {
    return locale === "ar" ? "بانتظار القرار" : "Pending decision";
  }
  return coc.decisionDate ?? "—";
}

/** Summary table: open COCs without effective date show em dash. */
export function cocEffectiveTableDisplay(coc: CocRecord): string {
  if (coc.effectiveDate?.trim()) return coc.effectiveDate;
  return "—";
}

export function cocBenefitBeforeDisplay(coc: CocRecord): string {
  if (coc.benefitBefore != null) return formatAed(coc.benefitBefore);
  if (coc.benefitAfter != null) return formatAed(coc.benefitAfter);
  return "—";
}

export function cocBenefitAfterDisplay(coc: CocRecord): string {
  if (coc.currentStatus === "Open" && coc.benefitAfter == null) return "—";
  if (coc.benefitAfter != null) return formatAed(coc.benefitAfter);
  if (coc.benefitBefore != null && coc.currentStatus !== "Open") {
    return formatAed(coc.benefitBefore);
  }
  return "—";
}

export function cocBenefitDiffDisplay(
  coc: CocRecord,
  locale: string = "en",
): string {
  if (coc.currentStatus === "Open" && coc.benefitAfter == null) {
    return locale === "ar" ? "قيد الانتظار" : "Pending";
  }
  if (coc.benefitBefore == null || coc.benefitAfter == null) return "—";
  const d = coc.benefitAfter - coc.benefitBefore;
  if (d === 0) return formatAed(0);
  if (d > 0) return `+${formatAed(d)}`;
  // Negative delta: format signed value so minus sits on the amount, not before the Dirham glyph
  return formatAed(d);
}