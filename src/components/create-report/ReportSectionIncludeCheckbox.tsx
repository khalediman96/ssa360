"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

export function ReportSectionIncludeCheckbox({
  included,
  sectionLabel,
  inputId,
  onToggle,
  className,
}: {
  included: boolean;
  sectionLabel: string;
  inputId: string;
  onToggle: (next: boolean) => void;
  className?: string;
}) {
  const t = useTranslations("report");

  return (
    <label
      className={cn(
        "create-report-section-card__include",
        className,
      )}
      htmlFor={inputId}
    >
      <input
        id={inputId}
        type="checkbox"
        className="executive-report-section-row__checkbox create-report-section-card__include-input"
        checked={included}
        aria-label={
          included
            ? t("excludeSectionAria", { section: sectionLabel })
            : t("includeSectionAria", { section: sectionLabel })
        }
        onChange={(e) => onToggle(e.target.checked)}
      />
      <span className="sr-only">{sectionLabel}</span>
    </label>
  );
}