import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";

const PREFIX = "ssa360.executive360.view.";

export type Executive360LayoutMode = "consolidated" | "standard";

type PersistedView = {
  activeTab: TabId;
  detailSubTab?: string;
  layoutMode?: Executive360LayoutMode;
};

export function readPersistedExecutive360View(
  subjectKey: string,
): PersistedView | null {
  if (typeof window === "undefined" || !subjectKey) return null;
  try {
    const raw = sessionStorage.getItem(`${PREFIX}${subjectKey}`);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedView;
  } catch {
    return null;
  }
}

export function writePersistedExecutive360View(
  subjectKey: string,
  view: PersistedView,
): void {
  if (typeof window === "undefined" || !subjectKey) return;
  try {
    sessionStorage.setItem(`${PREFIX}${subjectKey}`, JSON.stringify(view));
  } catch {
    /* ignore */
  }
}