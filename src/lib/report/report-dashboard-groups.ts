import {
  TAB_IDS,
  type TabId,
} from "@/components/dashboard-360/DashboardTabsNav";
import { INDIVIDUAL_TAB_IDS } from "@/lib/360/individual-detail-tabs";
import type { RolePermissions } from "@/lib/auth/rbac";
import {
  getReportSectionOptions,
  REPORT_SECTION_IDS,
  sectionToDashboardTab,
  type ReportSectionId,
  type ReportViewVariant,
} from "@/lib/export/executive-report-sections";
import en from "@/i18n/messages/en.json";
import ar from "@/i18n/messages/ar.json";

export type ReportDashboardGroup = {
  tabId: TabId;
  label: string;
  /** Export slice ids included when this group is selected. */
  sectionIds: ReportSectionId[];
  available: boolean;
};

function messages(locale: string) {
  return locale === "ar" ? ar : en;
}

function tabLabel(
  locale: string,
  tabId: TabId,
  view: ReportViewVariant,
): string {
  const m = messages(locale);
  if (view === "individual") {
    const v = m.tabsIndividual[tabId as keyof typeof m.tabsIndividual];
    if (typeof v === "string") return v;
  }
  const v = m.tabs[tabId];
  return typeof v === "string" ? v : tabId;
}

/** Primary tab order for the 360° standard / list layout. */
export function reportTabIdsForView(view: ReportViewVariant): TabId[] {
  const base = [...(view === "individual" ? INDIVIDUAL_TAB_IDS : TAB_IDS)];
  if (view === "individual" && !base.includes("payments")) {
    return [...base.slice(0, 3), "payments", ...base.slice(3)] as TabId[];
  }
  return base as TabId[];
}

/** All report slice ids mapped to a dashboard tab. */
export function reportSectionIdsForTab(tab: TabId): ReportSectionId[] {
  return REPORT_SECTION_IDS.filter((id) => sectionToDashboardTab(id) === tab);
}

function availableSectionIdsForView(
  view: ReportViewVariant,
  locale: string,
  perms: RolePermissions,
): ReportSectionId[] {
  return getReportSectionOptions(view, locale, perms)
    .filter((o) => o.available)
    .map((o) => o.id);
}

export function buildReportDashboardGroups(
  view: ReportViewVariant,
  locale: string,
  perms: RolePermissions,
): ReportDashboardGroup[] {
  const availableSet = new Set(
    availableSectionIdsForView(view, locale, perms),
  );
  const tabOrder = reportTabIdsForView(view);
  const byTab = new Map<TabId, ReportSectionId[]>();

  for (const id of REPORT_SECTION_IDS) {
    const tab = sectionToDashboardTab(id);
    if (!tab || !availableSet.has(id)) continue;
    const list = byTab.get(tab) ?? [];
    list.push(id);
    byTab.set(tab, list);
  }

  const orderedTabs: TabId[] = [
    ...tabOrder.filter((t) => byTab.has(t)),
    ...[...byTab.keys()].filter((t) => !tabOrder.includes(t)),
  ];

  return orderedTabs.map((tabId) => {
    const sectionIds = byTab.get(tabId) ?? [];
    return {
      tabId,
      label: tabLabel(locale, tabId, view),
      sectionIds,
      available: sectionIds.length > 0,
    };
  });
}

export function isGroupIncluded(
  sectionIds: ReportSectionId[],
  selectedIds: Set<ReportSectionId>,
): boolean {
  if (sectionIds.length === 0) return false;
  return sectionIds.every((id) => selectedIds.has(id));
}

export function applyGroupIncluded(
  prev: Set<ReportSectionId>,
  sectionIds: ReportSectionId[],
  included: boolean,
): Set<ReportSectionId> {
  const next = new Set(prev);
  for (const id of sectionIds) {
    if (included) next.add(id);
    else next.delete(id);
  }
  return next;
}

export function groupComment(
  sectionIds: ReportSectionId[],
  comments: Partial<Record<ReportSectionId, string>>,
): string {
  for (const id of sectionIds) {
    const v = comments[id];
    if (v?.trim()) return v;
  }
  return sectionIds[0] ? (comments[sectionIds[0]] ?? "") : "";
}

export function applyGroupComment(
  prev: Partial<Record<ReportSectionId, string>>,
  sectionIds: ReportSectionId[],
  value: string,
): Partial<Record<ReportSectionId, string>> {
  const next = { ...prev };
  for (const id of sectionIds) {
    next[id] = value;
  }
  return next;
}

/** Partial group selection from legacy drafts → full group on if any slice was selected. */
export function normalizeSelectedIdsToGroups(
  selected: Set<ReportSectionId>,
  groups: ReportDashboardGroup[],
): Set<ReportSectionId> {
  const next = new Set<ReportSectionId>();
  for (const group of groups) {
    const any = group.sectionIds.some((id) => selected.has(id));
    if (any) {
      for (const id of group.sectionIds) next.add(id);
    }
  }
  return next;
}

export function highlightTabIdFromSection(
  sectionId: ReportSectionId | undefined,
): TabId | undefined {
  if (!sectionId) return undefined;
  return sectionToDashboardTab(sectionId);
}