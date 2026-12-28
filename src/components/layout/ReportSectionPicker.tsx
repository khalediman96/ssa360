"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";
import type { ReportSectionId } from "@/lib/export/executive-report-sections";
import type { ReportSectionOption } from "@/lib/export/executive-report-sections";
import { cn } from "@/lib/utils/cn";

export function ReportSectionPicker({
  options,
  selectedIds,
  comments,
  highlightSectionId,
  onToggle,
  onCommentChange,
  onSelectAll,
  onClearAll,
  onViewOnDashboard,
}: {
  options: ReportSectionOption[];
  selectedIds: Set<ReportSectionId>;
  comments: Partial<Record<ReportSectionId, string>>;
  highlightSectionId?: ReportSectionId;
  onToggle: (id: ReportSectionId, next: boolean) => void;
  onCommentChange: (id: ReportSectionId, value: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  onViewOnDashboard?: (tab: TabId) => void;
}) {
  const t = useTranslations("report");
  const locale = useLocale();
  const highlightRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    if (!highlightSectionId || !highlightRef.current) return;
    const node = highlightRef.current;
    window.requestAnimationFrame(() => {
      node.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }, [highlightSectionId]);

  const available = options.filter((o) => o.available);

  return (
    <section className="executive-report-sections" aria-label={t("sectionsGroupTitle")}>
      <div className="executive-report-sections__toolbar">
        <p className="executive-report-sections__hint">{t("sectionsHint")}</p>
        <div className="executive-report-sections__bulk">
          <button
            type="button"
            className="executive-report-sections__bulk-btn"
            onClick={onSelectAll}
          >
            {t("selectAll")}
          </button>
          <button
            type="button"
            className="executive-report-sections__bulk-btn"
            onClick={onClearAll}
          >
            {t("clearAll")}
          </button>
        </div>
      </div>
      <ul className="executive-report-sections__list">
        {available.map((option) => (
          <ReportSectionRow
            key={option.id}
            option={option}
            checked={selectedIds.has(option.id)}
            comment={comments[option.id] ?? ""}
            locale={locale}
            rowRef={
              option.id === highlightSectionId ? highlightRef : undefined
            }
            onToggle={(next) => onToggle(option.id, next)}
            onCommentChange={(v) => onCommentChange(option.id, v)}
            onViewOnDashboard={
              option.dashboardTab && onViewOnDashboard
                ? () => onViewOnDashboard(option.dashboardTab!)
                : undefined
            }
          />
        ))}
      </ul>
    </section>
  );
}

function ReportSectionRow({
  option,
  checked,
  comment,
  locale,
  rowRef,
  onToggle,
  onCommentChange,
  onViewOnDashboard,
}: {
  option: ReportSectionOption;
  checked: boolean;
  comment: string;
  locale: string;
  rowRef?: RefObject<HTMLLIElement | null>;
  onToggle: (next: boolean) => void;
  onCommentChange: (value: string) => void;
  onViewOnDashboard?: () => void;
}) {
  const t = useTranslations("report");
  const inputId = `report-section-${option.id}`;

  return (
    <li
      ref={rowRef}
      className={cn(
        "executive-report-section-row",
        checked && "is-selected",
      )}
    >
      <div className="executive-report-section-row__head">
        <label className="executive-report-section-row__label" htmlFor={inputId}>
          <input
            id={inputId}
            type="checkbox"
            className="executive-report-section-row__checkbox"
            checked={checked}
            onChange={(e) => onToggle(e.target.checked)}
          />
          <span>{option.label}</span>
        </label>
        {onViewOnDashboard ? (
          <button
            type="button"
            className="executive-report-section-row__link"
            onClick={onViewOnDashboard}
          >
            {t("viewOnDashboard")}
          </button>
        ) : null}
      </div>
      <div
        className={cn(
          "executive-report-section-row__comment-shell",
          checked && "is-open",
        )}
      >
        <div className="executive-report-section-row__comment-inner">
          <div className="ssa-field executive-report-section-row__comment-field">
            <div className="ssa-field__label-row">
              <label
                className="ssa-field__label"
                htmlFor={`${inputId}-comment`}
              >
                {t("commentLabel")}
              </label>
            </div>
            <textarea
              id={`${inputId}-comment`}
              className="ssa-input ssa-textarea executive-report-section-row__textarea"
              dir={locale === "ar" ? "rtl" : "ltr"}
              placeholder={t("commentPlaceholder")}
              value={comment}
              disabled={!checked}
              onChange={(e) => onCommentChange(e.target.value)}
            />
          </div>
        </div>
      </div>
    </li>
  );
}