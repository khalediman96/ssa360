"use client";

import { useTranslations } from "next-intl";
import {
  formatExportIssuedAt,
  type ExportHistoryRecord,
} from "@/lib/report/export-history";

const ICON_PDF = "/assets/images/PDFIcon.svg";
const ICON_VIEW = "/assets/icons/standard/eye-empty.svg";
const ICON_DOWNLOAD = "/assets/icons/standard/download.svg";

export function ExportHistoryCard({
  record,
  locale,
  busyAction,
  onView,
  onDownload,
}: {
  record: ExportHistoryRecord;
  locale: string;
  busyAction: "view" | "download" | null;
  onView: () => void;
  onDownload: () => void;
}) {
  const t = useTranslations("report.history");
  const issued = formatExportIssuedAt(record.issuedAt, locale);

  const viewLabel =
    busyAction === "view" ? t("opening") : t("view");
  const downloadLabel =
    busyAction === "download" ? t("downloading") : t("download");

  return (
    <article className="executive-export-history-card">
      <img
        src={ICON_PDF}
        alt=""
        width={36}
        height={36}
        className="executive-export-history-card__pdf-icon"
        aria-hidden
      />
      <div className="executive-export-history-card__body">
        <h3 className="executive-export-history-card__title">
          {record.reportTitle}
        </h3>
        <p className="executive-export-history-card__meta tabular-nums">
          <span>{record.id}</span>
          <span className="executive-export-history-card__sep" aria-hidden>
            ·
          </span>
          <span>{issued}</span>
        </p>
        <p className="executive-export-history-card__ref tabular-nums">
          {record.reference}
        </p>
      </div>
      <div className="executive-export-history-card__actions">
        <button
          type="button"
          className="executive-export-history-card__icon-action"
          disabled={busyAction != null}
          onClick={onView}
          aria-label={viewLabel}
          aria-busy={busyAction === "view"}
        >
          <img
            src={ICON_VIEW}
            alt=""
            width={24}
            height={24}
            className="executive-export-history-card__action-icon"
            aria-hidden
          />
        </button>
        <button
          type="button"
          className="executive-export-history-card__icon-action"
          disabled={busyAction != null}
          onClick={onDownload}
          aria-label={downloadLabel}
          aria-busy={busyAction === "download"}
        >
          <img
            src={ICON_DOWNLOAD}
            alt=""
            width={24}
            height={24}
            className="executive-export-history-card__action-icon"
            aria-hidden
          />
        </button>
      </div>
    </article>
  );
}