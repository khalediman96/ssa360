"use client";

import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import "@/styles/ssa-status-banner.css";

export function ReportDraftBanner({ onDismiss }: { onDismiss: () => void }) {
  const t = useTranslations("report");

  return (
    <div
      className="ssa-banner ssa-banner--peer ssa-banner--row create-report-draft-banner"
      role="status"
    >
      <span className="create-report-draft-banner__icon-wrap" aria-hidden>
        <Info className="create-report-draft-banner__icon" strokeWidth={2.25} />
      </span>
      <p className="ssa-banner__message create-report-draft-banner__message">
        {t("draftSaved")}
      </p>
      <button
        type="button"
        className="ssa-banner__dismiss"
        onClick={onDismiss}
        aria-label={t("dismissDraftBanner")}
      >
        ×
      </button>
    </div>
  );
}