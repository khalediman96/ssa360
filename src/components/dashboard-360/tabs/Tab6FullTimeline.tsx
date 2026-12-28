"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type {
  Household360Record,
  Individual360Record,
  TimelineEvent,
  TimelineReferenceKind,
} from "@/types/360.types";
import { SectionCard } from "@/components/dashboard-360/detail/SectionCard";
import { TimelineFilterToolbar } from "@/components/dashboard-360/detail/TimelineFilterToolbar";
import { UnifiedTimelineFeed } from "@/components/dashboard-360/detail/UnifiedTimelineFeed";
import {
  filterTimelineEvents,
  sortTimelineEvents,
  type TimelineFilterCategory,
  type TimelineSortOrder,
} from "@/lib/360/timeline-display";
import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";

export function Tab6FullTimeline({
  data,
  variant,
  detailSubTab,
  onDetailSubTabHandled,
  onNavigateTab,
  layout = "tabbed",
}: {
  data: Individual360Record | Household360Record;
  variant: "individual" | "household";
  detailSubTab?: string;
  onDetailSubTabHandled?: () => void;
  onNavigateTab?: (tab: TabId, subTab?: string) => void;
  layout?: "tabbed" | "stacked";
}) {
  const locale = useLocale();
  const t = useTranslations(
    variant === "individual" ? "tabsIndividual" : "tabs",
  );

  const [categories, setCategories] = useState<TimelineFilterCategory[]>([
    "ALL",
  ]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sortOrder, setSortOrder] = useState<TimelineSortOrder>("desc");

  useEffect(() => {
    if (layout === "stacked") return;
    if (!detailSubTab) return;
    if (detailSubTab === "milestones") {
      onNavigateTab?.("appHousehold", "lifecycle");
    }
    if (detailSubTab === "milestones" || detailSubTab === "events") {
      onDetailSubTabHandled?.();
    }
  }, [detailSubTab, onDetailSubTabHandled, onNavigateTab, layout]);

  const events =
    variant === "individual"
      ? (data as Individual360Record).timeline
      : (data as Household360Record).fullTimeline;

  const defaultApplicationVersion =
    variant === "household"
      ? (data as Household360Record).applicationVersion
      : undefined;

  const filtered = useMemo(() => {
    const list = filterTimelineEvents(events, {
      categories,
      fromDate: fromDate.trim() || undefined,
      toDate: toDate.trim() || undefined,
    });
    return sortTimelineEvents(list, sortOrder);
  }, [events, categories, fromDate, toDate, sortOrder]);

  const hasActiveFilters =
    !(categories.length === 1 && categories[0] === "ALL") ||
    Boolean(fromDate.trim() || toDate.trim()) ||
    sortOrder !== "desc";

  function clearAllFilters() {
    setCategories(["ALL"]);
    setFromDate("");
    setToDate("");
    setSortOrder("desc");
  }

  function toggleCategory(cat: TimelineFilterCategory) {
    if (cat === "ALL") {
      setCategories(["ALL"]);
      return;
    }
    setCategories((prev) => {
      const withoutAll = prev.filter((c) => c !== "ALL");
      const has = withoutAll.includes(cat);
      const next = has
        ? withoutAll.filter((c) => c !== cat)
        : [...withoutAll, cat];
      return next.length === 0 ? ["ALL"] : next;
    });
  }

  function handleReferenceClick(ev: TimelineEvent) {
    if (!onNavigateTab) return;
    const target = refNavigationTarget(
      ev.referenceKind,
      ev.referenceId,
      variant,
    );
    if (target) onNavigateTab(target.tab, target.subTab);
  }

  return (
    <div className="space-y-4 executive-timeline-tab">
      <SectionCard title={t("timeline")} className="executive-timeline-section">
        <div className="executive-timeline-toolbar-sticky">
          <TimelineFilterToolbar
            selectedCategories={categories}
            onToggleCategory={toggleCategory}
            fromDate={fromDate}
            toDate={toDate}
            onDateRangeApply={({ from, to }) => {
              setFromDate(from);
              setToDate(to);
            }}
            onClearDates={() => {
              setFromDate("");
              setToDate("");
            }}
            onClearFilters={clearAllFilters}
            hasActiveFilters={hasActiveFilters}
            sortOrder={sortOrder}
            onSortOrderChange={setSortOrder}
            resultCount={filtered.length}
          />
        </div>
        <UnifiedTimelineFeed
          events={filtered}
          locale={locale}
          defaultApplicationVersion={defaultApplicationVersion}
          onReferenceClick={onNavigateTab ? handleReferenceClick : undefined}
          scrollLabels={{
            back: t("scrollTabsBack"),
            forward: t("scrollTabsForward"),
            up: t("scrollContentUp"),
            down: t("scrollContentDown"),
          }}
        />
      </SectionCard>
    </div>
  );
}

function refNavigationTarget(
  kind: TimelineReferenceKind | undefined,
  refId: string | undefined,
  variant: "individual" | "household",
): { tab: TabId; subTab?: string } | null {
  const visitTarget = (): { tab: TabId; subTab?: string } | null =>
    variant === "household"
      ? { tab: "visits", subTab: "overview" }
      : null;

  if (!kind && refId) {
    if (refId.startsWith("RFCOC") || refId.startsWith("COC"))
      return { tab: "appHousehold", subTab: "coc" };
    if (refId.startsWith("HLD")) return { tab: "payments", subTab: "holds" };
    if (refId.startsWith("CMP")) return { tab: "casesCompliance", subTab: "cases" };
    if (refId.startsWith("SC-")) return visitTarget();
    if (refId.startsWith("VST") || refId.startsWith("HV-"))
      return visitTarget();
  }
  switch (kind) {
    case "COC":
      return { tab: "appHousehold", subTab: "coc" };
    case "HOLD":
    case "PAYMENT":
      return variant === "individual"
        ? { tab: "financials", subTab: "holds" }
        : { tab: "payments", subTab: "holds" };
    case "CASE":
    case "RECOVERY":
      return { tab: "casesCompliance", subTab: "cases" };
    case "VISIT":
      return visitTarget();
    case "APPLICATION":
      return { tab: "appHousehold", subTab: "lifecycle" };
    default:
      return null;
  }
}