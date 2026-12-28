"use client";

import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { paginationRange } from "@/lib/table/detail-table-query";

export function DetailTablePagination({
  page,
  pageSize,
  totalRows,
  onPageChange,
}: {
  page: number;
  pageSize: number;
  totalRows: number;
  onPageChange: (page: number) => void;
}) {
  const t = useTranslations("detail.table");
  const pageCount = Math.max(1, Math.ceil(totalRows / pageSize));

  if (totalRows === 0) return null;

  const from = totalRows === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalRows);
  const pages = paginationRange(page, pageCount);

  return (
    <nav className="ssa-pagination" aria-label={t("paginationAria")}>
      <p className="ssa-pagination__meta">
        {t("showing", { from, to, total: totalRows })}
      </p>
      {pageCount > 1 ? (
        <div className="ssa-pagination__pages">
          <button
            type="button"
            className="ssa-pagination__btn"
            disabled={page <= 1}
            aria-label={t("prev")}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft className="mx-auto h-4 w-4 rtl:hidden" aria-hidden />
            <ChevronRight className="mx-auto hidden h-4 w-4 rtl:block" aria-hidden />
          </button>
          {pages.map((p) => (
            <button
              key={p}
              type="button"
              className={`ssa-pagination__btn${p === page ? " is-active" : ""}`}
              aria-label={t("page", { page: p })}
              aria-current={p === page ? "page" : undefined}
              onClick={() => onPageChange(p)}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            className="ssa-pagination__btn"
            disabled={page >= pageCount}
            aria-label={t("next")}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight className="mx-auto h-4 w-4 rtl:hidden" aria-hidden />
            <ChevronLeft className="mx-auto hidden h-4 w-4 rtl:block" aria-hidden />
          </button>
        </div>
      ) : null}
    </nav>
  );
}