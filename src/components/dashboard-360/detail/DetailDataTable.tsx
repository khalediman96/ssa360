"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";
import {
  ExecutiveOverflowScroller,
  type OverflowAxes,
} from "@/components/dashboard-360/detail/ExecutiveOverflowScroller";
import { MemberRollupTableScroller } from "@/components/dashboard-360/detail/MemberRollupTableScroller";
import { DetailTablePagination } from "@/components/dashboard-360/detail/DetailTablePagination";
import { paginateRows, totalPages } from "@/lib/table/detail-table-query";
import { wrapAedDisplay } from "@/components/ui/AedDisplay";
import { DetailEmptyState } from "@/components/ui/EmptyState";
import type { EmptyStateIconKey } from "@/lib/ui/empty-state-icons";

export type DetailColumn<T> = {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  className?: string;
};

export function DetailDataTable<T>({
  columns,
  rows,
  getRowKey,
  className,
  tableClassName,
  compact,
  pageSize = 5,
  pagination = true,
  scrollAxes = "xy",
  scrollerClassName,
  horizontalScrollStepPx,
  horizontalOverflow = "default",
  onRowClick,
  emptyMessage,
  emptyIcon = "table",
}: {
  columns: DetailColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  className?: string;
  tableClassName?: string;
  compact?: boolean;
  pageSize?: number;
  pagination?: boolean;
  scrollAxes?: OverflowAxes;
  scrollerClassName?: string;
  horizontalScrollStepPx?: number;
  /**
   * `hidden` — overflow-x scroll with no visible scrollbar or chevrons (trackpad / touch / Shift+wheel).
   * `clip` — disable horizontal overflow.
   */
  horizontalOverflow?: "default" | "hidden" | "clip" | "chevron";
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
  emptyIcon?: EmptyStateIconKey;
}) {
  const t = useTranslations("tabs");
  const tEmpty = useTranslations("detail.empty");
  const [page, setPage] = useState(1);

  const pageCount = totalPages(rows.length, pageSize);
  const safePage = Math.min(page, pageCount);

  const visibleRows = useMemo(() => {
    if (!pagination || rows.length <= pageSize) {
      return rows;
    }
    return paginateRows(rows, safePage, pageSize);
  }, [rows, pagination, pageSize, safePage]);

  const table = (
    <table className={cn(compact && "text-xs", tableClassName)}>
      <thead>
        <tr>
          {columns.map((col) => (
            <th key={col.key} className={col.className}>
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {visibleRows.length === 0 ? (
          <tr>
            <td colSpan={columns.length} className="executive-detail-table__empty">
              <DetailEmptyState
                message={emptyMessage ?? tEmpty("noData")}
                icon={emptyIcon}
                className="ssa-empty-state--table"
              />
            </td>
          </tr>
        ) : (
          visibleRows.map((row) => (
            <tr
              key={getRowKey(row)}
              className={onRowClick ? "executive-detail-table__row--clickable" : undefined}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              onKeyDown={
                onRowClick
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onRowClick(row);
                      }
                    }
                  : undefined
              }
              tabIndex={onRowClick ? 0 : undefined}
              role={onRowClick ? "button" : undefined}
            >
              {columns.map((col) => (
                <td key={col.key} className={col.className}>
                  {wrapAedDisplay(col.render(row))}
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
  );

  const useHiddenHorizontal =
    horizontalOverflow === "hidden" || horizontalOverflow === "clip";

  return (
    <div className={cn("executive-detail-table-suite", className)}>
      {horizontalOverflow === "chevron" ? (
        <MemberRollupTableScroller
          className={scrollerClassName}
          scrollStepPx={horizontalScrollStepPx}
          backLabel={t("scrollTabsBack")}
          forwardLabel={t("scrollTabsForward")}
        >
          {table}
        </MemberRollupTableScroller>
      ) : useHiddenHorizontal ? (
        <div
          className={cn(
            "executive-detail-table-wrap",
            horizontalOverflow === "hidden" &&
              "executive-detail-table-wrap--scroll-x-hidden",
            horizontalOverflow === "clip" &&
              "executive-detail-table-wrap--no-scroll-x",
            scrollerClassName,
          )}
        >
          <div className="executive-detail-table-viewport-x executive-scroll-viewport">
            {table}
          </div>
        </div>
      ) : (
        <ExecutiveOverflowScroller
          axes={scrollAxes}
          flushContent
          scrollStepPx={horizontalScrollStepPx}
          className={cn("executive-detail-table-wrap", scrollerClassName)}
          backLabel={t("scrollTabsBack")}
          forwardLabel={t("scrollTabsForward")}
          upLabel={t("scrollContentUp")}
          downLabel={t("scrollContentDown")}
        >
          {table}
        </ExecutiveOverflowScroller>
      )}
      {pagination && rows.length > 0 ? (
        <DetailTablePagination
          page={safePage}
          pageSize={pageSize}
          totalRows={rows.length}
          onPageChange={setPage}
        />
      ) : null}
    </div>
  );
}