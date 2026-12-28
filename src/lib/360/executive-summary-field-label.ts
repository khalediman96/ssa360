import type { useTranslations } from "next-intl";
import type { ExecutiveSummaryIconKey } from "@/lib/360/executive-summary-icons";

type DetailFieldsTranslate = ReturnType<typeof useTranslations<"detail.fields">>;

/** Resolves executive summary card labels from `detail.fields.*` (EN/AR). */
export function labelForExecutiveSummaryField(
  tFields: DetailFieldsTranslate,
  key: ExecutiveSummaryIconKey,
): string {
  if (tFields.has(key)) {
    return tFields(key);
  }
  return key;
}