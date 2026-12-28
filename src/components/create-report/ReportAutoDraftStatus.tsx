"use client";

import { useTranslations } from "next-intl";

export function ReportAutoDraftStatus({ visible }: { visible: boolean }) {
  const t = useTranslations("report");

  if (!visible) return null;

  return (
    <p
      className="create-report-auto-draft-status"
      role="status"
      aria-live="polite"
    >
      {t("draftAutoSaved")}
    </p>
  );
}