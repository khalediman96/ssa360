"use client";

import { Executive360LayoutToggle } from "@/components/dashboard-360/Executive360LayoutToggle";
import { Executive360FileScopeToggle } from "@/components/dashboard-360/Executive360FileScopeToggle";
import { StandardSectionNavFab } from "@/components/dashboard-360/StandardSectionNavFab";
import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";
import type { Executive360LayoutMode } from "@/lib/360/executive-360-view-persist";
import type { Search360Result } from "@/types/360.types";

export function Executive360FabRail({
  layoutMode,
  onLayoutChange,
  result,
  view,
  activeTab,
  onNavigateTab,
}: {
  layoutMode: Executive360LayoutMode;
  onLayoutChange: (mode: Executive360LayoutMode) => void;
  result: Search360Result;
  view: "individual" | "household";
  activeTab: TabId;
  onNavigateTab: (tab: TabId, subTab?: string) => void;
}) {
  return (
    <div className="executive-360-fab-rail">
      <Executive360LayoutToggle layout={layoutMode} onChange={onLayoutChange} />
      <Executive360FileScopeToggle result={result} />
      {layoutMode === "standard" ? (
        <StandardSectionNavFab
          view={view}
          activeTab={activeTab}
          onNavigateTab={onNavigateTab}
        />
      ) : null}
    </div>
  );
}