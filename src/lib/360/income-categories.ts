import type { IncomeSourceItem, LocalizedText } from "@/types/360.types";

/** BRD income categories (another.md §3). */
export const INCOME_CATEGORY_KEYS = [
  "employment",
  "pension",
  "retirement",
  "business",
  "propertyRental",
  "investment",
  "socialBenefits",
  "otherGovernment",
  "other",
] as const;

export type IncomeCategoryKey = (typeof INCOME_CATEGORY_KEYS)[number];

const CATEGORY_MATCHERS: Record<
  IncomeCategoryKey,
  (typeEn: string) => boolean
> = {
  employment: (t) => /employment/i.test(t),
  pension: (t) => /pension/i.test(t) && !/retirement/i.test(t),
  retirement: (t) => /retirement/i.test(t),
  business: (t) => /business|commercial/i.test(t),
  propertyRental: (t) => /property|rental/i.test(t),
  investment: (t) => /investment|stock/i.test(t),
  socialBenefits: (t) => /social benefit/i.test(t),
  otherGovernment: (t) => /government/i.test(t) && !/social benefit/i.test(t),
  other: (t) => /other income/i.test(t),
};

export function resolveIncomeCategoryKey(
  incomeType: LocalizedText,
): IncomeCategoryKey {
  const en = incomeType.en.trim();
  for (const key of INCOME_CATEGORY_KEYS) {
    if (key === "other") continue;
    if (CATEGORY_MATCHERS[key](en)) return key;
  }
  if (CATEGORY_MATCHERS.other(en)) return "other";
  return "other";
}

export type IncomeCategoryGroup = {
  categoryKey: IncomeCategoryKey;
  sources: IncomeSourceItem[];
};

export function groupIncomeSourcesByCategory(
  sources: IncomeSourceItem[],
): IncomeCategoryGroup[] {
  const buckets = new Map<IncomeCategoryKey, IncomeSourceItem[]>();
  for (const key of INCOME_CATEGORY_KEYS) {
    buckets.set(key, []);
  }
  for (const source of sources) {
    const key = resolveIncomeCategoryKey(source.incomeType);
    buckets.get(key)!.push(source);
  }
  return INCOME_CATEGORY_KEYS.map((categoryKey) => ({
    categoryKey,
    sources: buckets.get(categoryKey) ?? [],
  }));
}