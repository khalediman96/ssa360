"use client";

import {
  ExecutiveSummaryIconGrid,
  type ExecutiveSummaryGridItem,
} from "@/components/dashboard-360/detail/ExecutiveSummaryIconGrid";
import {
  overviewRowsToIconGrid,
  type OverviewIconRow,
} from "@/lib/360/overview-section-icon-grid";

export function OverviewSectionIconCards({
  rows,
  ariaLabel,
  className,
}: {
  rows: OverviewIconRow[];
  ariaLabel: string;
  className?: string;
}) {
  const items: ExecutiveSummaryGridItem[] = overviewRowsToIconGrid(rows);
  return (
    <ExecutiveSummaryIconGrid
      items={items}
      className={className}
      ariaLabel={ariaLabel}
    />
  );
}