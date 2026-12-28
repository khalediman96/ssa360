import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";

/** Top-level detail tabs shown for individual 360 (six sections). */
export const INDIVIDUAL_TAB_IDS = [
  "overview",
  "appHousehold",
  "financials",
  "empowerment",
  "casesCompliance",
  "timeline",
] as const;

export type IndividualPrimaryTabId = (typeof INDIVIDUAL_TAB_IDS)[number];

export const PAYMENT_DETAIL_SUB_TABS = ["history", "holds", "ledger"] as const;

const PAYMENT_DETAIL_SUB_TAB_SET = new Set<string>(PAYMENT_DETAIL_SUB_TABS);

/** Map legacy / orbit tab targets onto individual primary tabs + sub-tab intent. */
export function remapIndividualDetailNavigation(
  tab: TabId,
  subTab?: string,
): { tab: TabId; subTab?: string } {
  if (tab === "payments") {
    if (subTab && PAYMENT_DETAIL_SUB_TAB_SET.has(subTab)) {
      return { tab: "financials", subTab };
    }
    return { tab: "financials", subTab: subTab ?? "history" };
  }
  if (tab === "visits") {
    return { tab: "timeline" };
  }
  // Deductions live under Financials; legacy orbit used Cases → Holds.
  if (tab === "casesCompliance" && subTab === "deductions") {
    return { tab: "financials", subTab: "deductions" };
  }
  return { tab, subTab };
}

export function isIndividualPrimaryTab(
  tab: TabId,
): tab is IndividualPrimaryTabId {
  return (INDIVIDUAL_TAB_IDS as readonly string[]).includes(tab);
}

export function coerceIndividualActiveTab(tab: TabId): TabId {
  const remapped = remapIndividualDetailNavigation(tab);
  return remapped.tab;
}