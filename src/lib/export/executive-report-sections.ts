import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";
import type { RolePermissions } from "@/lib/auth/rbac";
import en from "@/i18n/messages/en.json";
import ar from "@/i18n/messages/ar.json";

export const REPORT_SECTION_IDS = [
  "executiveKpis",
  "overview",
  "managementAlerts",
  "cocSummary",
  "appHousehold",
  "financials",
  "payments",
  "paymentHolds",
  "fundRecovery",
  "visits",
  "empowerment",
  "casesCompliance",
  "timeline",
] as const;

export type ReportSectionId = (typeof REPORT_SECTION_IDS)[number];

export type ReportViewVariant = "individual" | "household";

export type ReportSectionOption = {
  id: ReportSectionId;
  label: string;
  dashboardTab?: TabId;
  /** Omit from picker when false (RBAC or view). */
  available: boolean;
};

type TabsMessages = (typeof en)["tabs"];

function messages(locale: string) {
  return locale === "ar" ? ar : en;
}

function tabTitle(locale: string, key: keyof TabsMessages): string {
  const m = messages(locale).tabs;
  const v = m[key];
  return typeof v === "string" ? v : key;
}

function tabTitleIndividual(locale: string, key: keyof TabsMessages): string {
  const m = messages(locale).tabsIndividual;
  const v = m[key as keyof typeof m];
  return typeof v === "string" ? v : tabTitle(locale, key);
}

const HOUSEHOLD_ONLY: ReadonlySet<ReportSectionId> = new Set([
  "paymentHolds",
  "fundRecovery",
  "visits",
]);

const INDIVIDUAL_IDS: ReportSectionId[] = [
  "executiveKpis",
  "overview",
  "managementAlerts",
  "cocSummary",
  "appHousehold",
  "financials",
  "empowerment",
  "casesCompliance",
  "payments",
  "timeline",
];

const HOUSEHOLD_IDS: ReportSectionId[] = [
  "executiveKpis",
  "overview",
  "managementAlerts",
  "cocSummary",
  "appHousehold",
  "financials",
  "payments",
  "paymentHolds",
  "fundRecovery",
  "visits",
  "empowerment",
  "casesCompliance",
  "timeline",
];

function labelForId(
  locale: string,
  id: ReportSectionId,
  view: ReportViewVariant,
): string {
  const L = locale === "ar";
  const tabKey = sectionToDashboardTab(id);
  if (tabKey) {
    return view === "individual"
      ? tabTitleIndividual(locale, tabKey)
      : tabTitle(locale, tabKey);
  }
  switch (id) {
    case "executiveKpis":
      return L ? "مؤشرات الأداء التنفيذية" : "Executive KPIs";
    case "managementAlerts":
      return L ? "تنبيهات الإدارة" : "Management alerts";
    case "cocSummary":
      return messages(locale).detail.coc.summaryTitle;
    case "paymentHolds":
      return L ? "حجوزات الدفع" : "Payment holds";
    case "fundRecovery":
      return L ? "استرداد الأموال" : "Fund recovery";
    default:
      return id;
  }
}

export function sectionToDashboardTab(id: ReportSectionId): TabId | undefined {
  switch (id) {
    case "overview":
    case "executiveKpis":
    case "managementAlerts":
      return "overview";
    case "appHousehold":
    case "cocSummary":
      return "appHousehold";
    case "financials":
    case "paymentHolds":
    case "fundRecovery":
      return "financials";
    case "payments":
      return "payments";
    case "visits":
      return "visits";
    case "empowerment":
      return "empowerment";
    case "casesCompliance":
      return "casesCompliance";
    case "timeline":
      return "timeline";
    default:
      return undefined;
  }
}

export function dashboardTabToHighlightSection(
  tab: TabId,
  view: ReportViewVariant,
): ReportSectionId {
  if (tab === "overview") return "overview";
  if (tab === "appHousehold") {
    return view === "household" ? "appHousehold" : "appHousehold";
  }
  if (tab === "financials") return "financials";
  if (tab === "payments") return "payments";
  if (tab === "visits") return "visits";
  if (tab === "empowerment") return "empowerment";
  if (tab === "casesCompliance") return "casesCompliance";
  if (tab === "timeline") return "timeline";
  return "overview";
}

function isAvailable(
  id: ReportSectionId,
  view: ReportViewVariant,
  perms: RolePermissions,
): boolean {
  if (view === "individual" && HOUSEHOLD_ONLY.has(id)) return false;
  if (id === "casesCompliance" && !perms.canViewCompliance) return false;
  return true;
}

export function getReportSectionOptions(
  view: ReportViewVariant,
  locale: string,
  perms: RolePermissions,
): ReportSectionOption[] {
  const ids = view === "individual" ? INDIVIDUAL_IDS : HOUSEHOLD_IDS;
  return ids.map((id) => ({
    id,
    label: labelForId(locale, id, view),
    dashboardTab: sectionToDashboardTab(id),
    available: isAvailable(id, view, perms),
  }));
}

export function defaultSelectedSectionIdsForView(
  view: ReportViewVariant,
  locale: string,
  perms: RolePermissions,
): ReportSectionId[] {
  return getReportSectionOptions(view, locale, perms)
    .filter((o) => o.available)
    .map((o) => o.id);
}

export function isReportSectionId(value: string): value is ReportSectionId {
  return (REPORT_SECTION_IDS as readonly string[]).includes(value);
}