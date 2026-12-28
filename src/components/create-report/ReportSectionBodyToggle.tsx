"use client";

import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

/** Primary +/- to expand/collapse section body (same control style as include toggle). */
export function ReportSectionBodyToggle({
  bodyOpen,
  onToggle,
  sectionLabel,
}: {
  bodyOpen: boolean;
  onToggle: () => void;
  sectionLabel: string;
}) {
  const t = useTranslations("report");

  return (
    <button
      type="button"
      className={cn(
        "create-report-section-toggle ssa-btn ssa-btn--primary",
        bodyOpen && "create-report-section-toggle--included",
      )}
      aria-expanded={bodyOpen}
      aria-label={
        bodyOpen
          ? t("collapseSectionBodyAria", { section: sectionLabel })
          : t("expandSectionBodyAria", { section: sectionLabel })
      }
      onClick={onToggle}
    >
      {bodyOpen ? (
        <Minus size={18} strokeWidth={2.25} aria-hidden />
      ) : (
        <Plus size={18} strokeWidth={2.25} aria-hidden />
      )}
    </button>
  );
}