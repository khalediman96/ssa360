"use client";

import { useTranslations } from "next-intl";
import { SsaDateRangePicker } from "@/components/ui/SsaDateRangePicker";

export function ExportHistoryFilterBar({
  fromDate,
  toDate,
  onDateRangeApply,
  onClear,
}: {
  fromDate: string;
  toDate: string;
  onDateRangeApply: (range: { from: string; to: string }) => void;
  onClear: () => void;
}) {
  const tTl = useTranslations("detail.timeline");

  return (
    <div className="executive-export-history-filter">
      <SsaDateRangePicker
        className="executive-export-history-filter__picker ssa-date-range--block"
        fromDate={fromDate}
        toDate={toDate}
        onApply={onDateRangeApply}
        onClear={onClear}
        ariaLabel={tTl("dateRange.triggerAria")}
      />
    </div>
  );
}