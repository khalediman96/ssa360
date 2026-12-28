"use client";

import { useTranslations } from "next-intl";
import {
  TIMELINE_FILTER_CATEGORIES,
  type TimelineFilterCategory,
  type TimelineSortOrder,
} from "@/lib/360/timeline-display";
import { SsaDateRangePicker } from "@/components/ui/SsaDateRangePicker";
import { cn } from "@/lib/utils/cn";

export function TimelineFilterToolbar({
  selectedCategories,
  onToggleCategory,
  fromDate,
  toDate,
  onDateRangeApply,
  onClearDates,
  onClearFilters,
  sortOrder,
  onSortOrderChange,
  resultCount,
  hasActiveFilters,
}: {
  selectedCategories: TimelineFilterCategory[];
  onToggleCategory: (cat: TimelineFilterCategory) => void;
  fromDate: string;
  toDate: string;
  onDateRangeApply: (range: { from: string; to: string }) => void;
  onClearDates: () => void;
  onClearFilters: () => void;
  sortOrder: TimelineSortOrder;
  onSortOrderChange: (order: TimelineSortOrder) => void;
  resultCount: number;
  hasActiveFilters: boolean;
}) {
  const tTl = useTranslations("detail.timeline");
  const tCat = useTranslations("detail.timeline.categories");

  const allActive =
    selectedCategories.length === 0 || selectedCategories.includes("ALL");

  function chipActive(cat: TimelineFilterCategory): boolean {
    if (cat === "ALL") return allActive;
    return !allActive && selectedCategories.includes(cat);
  }

  return (
    <div className="executive-timeline-toolbar">
      <div
        className="executive-timeline-category-filters"
        role="group"
        aria-label={tTl("filterAria")}
      >
        {TIMELINE_FILTER_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={chipActive(cat)}
            className={cn(
              "executive-timeline-category-filters__btn",
              chipActive(cat) && "is-active",
            )}
            onClick={() => onToggleCategory(cat)}
          >
            {tCat(cat)}
          </button>
        ))}
      </div>

      <div className="executive-timeline-toolbar__controls">
        <SsaDateRangePicker
          fromDate={fromDate}
          toDate={toDate}
          onApply={onDateRangeApply}
          onClear={onClearDates}
          ariaLabel={tTl("dateRange.triggerAria")}
        />
        <div className="executive-timeline-toolbar__actions-end">
          <div
            className="executive-coc-segmented executive-coc-segmented--sort"
            role="group"
            aria-label={tTl("sortAria")}
          >
            <button
              type="button"
              aria-pressed={sortOrder === "desc"}
              className={cn(
                "executive-coc-segmented__btn",
                sortOrder === "desc" && "is-active",
                "is-first",
              )}
              onClick={() => onSortOrderChange("desc")}
            >
              {tTl("sortNewest")}
            </button>
            <button
              type="button"
              aria-pressed={sortOrder === "asc"}
              className={cn(
                "executive-coc-segmented__btn",
                sortOrder === "asc" && "is-active",
                "is-last",
              )}
              onClick={() => onSortOrderChange("asc")}
            >
              {tTl("sortOldest")}
            </button>
          </div>
          <button
            type="button"
            className="executive-timeline-toolbar__clear-filters"
            disabled={!hasActiveFilters}
            onClick={onClearFilters}
          >
            {tTl("clearFilters")}
          </button>
        </div>
      </div>

      <p className="executive-timeline-toolbar__count">
        {tTl("showingCount", { count: resultCount })}
      </p>
    </div>
  );
}