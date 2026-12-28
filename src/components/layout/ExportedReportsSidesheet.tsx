"use client";

import "@/styles/ssa-input-kit.css";
import "@/styles/export-history.css";

import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ExecutiveDetailSidesheet } from "@/components/dashboard-360/detail/ExecutiveDetailSidesheet";
import { ExportHistoryCard } from "@/components/layout/ExportHistoryCard";
import { ExportHistoryFilterBar } from "@/components/layout/ExportHistoryFilterBar";
import {
  downloadExportHistoryRecord,
  filterExportHistoryByDateRange,
  listExportHistory,
  openExportHistoryRecordInNewTab,
  type ExportHistoryRecord,
} from "@/lib/report/export-history";

export function ExportedReportsSidesheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("report.history");
  const locale = useLocale();
  const [records, setRecords] = useState<ExportHistoryRecord[]>([]);
  const [fromDraft, setFromDraft] = useState("");
  const [toDraft, setToDraft] = useState("");
  const [appliedFrom, setAppliedFrom] = useState("");
  const [appliedTo, setAppliedTo] = useState("");
  const [busy, setBusy] = useState<{
    id: string;
    action: "view" | "download";
  } | null>(null);

  const refresh = useCallback(() => {
    setRecords(listExportHistory());
  }, []);

  useEffect(() => {
    if (open) refresh();
  }, [open, refresh]);

  const visible = filterExportHistoryByDateRange(
    records,
    appliedFrom,
    appliedTo,
  );

  const onDateRangeApply = (range: { from: string; to: string }) => {
    setFromDraft(range.from);
    setToDraft(range.to);
    setAppliedFrom(range.from.trim());
    setAppliedTo(range.to.trim());
  };

  const onClear = () => {
    setFromDraft("");
    setToDraft("");
    setAppliedFrom("");
    setAppliedTo("");
  };

  const onDownload = async (record: ExportHistoryRecord) => {
    setBusy({ id: record.id, action: "download" });
    try {
      await downloadExportHistoryRecord(record);
    } finally {
      setBusy(null);
    }
  };

  const onView = async (record: ExportHistoryRecord) => {
    setBusy({ id: record.id, action: "view" });
    try {
      await openExportHistoryRecordInNewTab(record);
    } finally {
      setBusy(null);
    }
  };

  return (
    <ExecutiveDetailSidesheet
      open={open}
      onClose={onClose}
      title={t("title")}
      description={t("description")}
      panelClassName="ssa-sidesheet--report"
      primaryCloseFooter
    >
      <div className="executive-export-history">
        <ExportHistoryFilterBar
          fromDate={fromDraft}
          toDate={toDraft}
          onDateRangeApply={onDateRangeApply}
          onClear={onClear}
        />
        {visible.length === 0 ? (
          <p className="executive-export-history__empty">{t("emptyHistory")}</p>
        ) : (
          <ul className="executive-export-history-list">
            {visible.map((record) => (
              <li key={record.id}>
                <ExportHistoryCard
                  record={record}
                  locale={locale}
                  busyAction={
                    busy?.id === record.id ? busy.action : null
                  }
                  onView={() => void onView(record)}
                  onDownload={() => void onDownload(record)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </ExecutiveDetailSidesheet>
  );
}