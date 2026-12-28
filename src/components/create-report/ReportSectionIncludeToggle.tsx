"use client";

import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

export function ReportSectionIncludeToggle({
  included,
  onToggle,
  sectionLabel,
}: {
  included: boolean;
  onToggle: () => void;
  sectionLabel: string;
}) {
  const t = useTranslations("report");

  return (
    <button
      type="button"
      className={cn(
        "create-report-section-toggle ssa-btn ssa-btn--primary",
        included && "create-report-section-toggle--included",
      )}
      aria-pressed={included}
      aria-label={
        included
          ? t("excludeSectionAria", { section: sectionLabel })
          : t("includeSectionAria", { section: sectionLabel })
      }
      onClick={onToggle}
    >
      {included ? (
        <Minus size={18} strokeWidth={2.25} aria-hidden />
      ) : (
        <Plus size={18} strokeWidth={2.25} aria-hidden />
      )}
    </button>
  );
}