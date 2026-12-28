import type { CocRecord } from "@/types/360.types";
import { formatCocDisplayDate } from "@/lib/coc/coc-display";

export type CocStatusTone = "open" | "approved" | "rejected";

export function cocStatusTone(status: CocRecord["currentStatus"]): CocStatusTone {
  switch (status) {
    case "Open":
      return "open";
    case "Approved":
      return "approved";
    case "Rejected":
      return "rejected";
  }
}

/** Executive summary table + list: Open → “Under review”. */
export function cocStatusLabel(
  coc: CocRecord,
  locale: string,
): string {
  if (locale === "ar") {
    if (coc.currentStatus === "Open") return "قيد المراجعة";
    if (coc.currentStatus === "Approved") return "معتمد";
    return "مرفوض";
  }
  if (coc.currentStatus === "Open") return "Under review";
  if (coc.currentStatus === "Approved") return "Approved";
  return "Rejected";
}

/** Optional decision date sublabel for approved/rejected rows. */
export function cocStatusWithDecision(
  coc: CocRecord,
  locale: string,
): string {
  const base = cocStatusLabel(coc, locale);
  if (coc.currentStatus === "Approved" && coc.decisionDate?.trim()) {
    const when = formatCocDisplayDate(coc.decisionDate, locale);
    return locale === "ar" ? `${base} (${when})` : `${base} (${when})`;
  }
  return base;
}

export function cocTypeSummary(coc: CocRecord, locale: string): string {
  const type =
    locale === "ar"
      ? coc.cocType.ar.trim()
      : coc.cocType.en.trim();
  const sub =
    locale === "ar"
      ? coc.cocSubType.ar.trim()
      : coc.cocSubType.en.trim();
  const sep = locale === "ar" ? " · " : " · ";
  return `${type}${sep}${sub}`;
}

export function cocAffectedMembersSummary(
  coc: CocRecord,
  locale: string,
): string {
  if (!coc.affectedMembers.length) return "—";
  return coc.affectedMembers
    .map((m) => (locale === "ar" ? m.ar : m.en))
    .join(locale === "ar" ? "، " : ", ");
}