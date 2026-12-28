"use client";

import "@/styles/ssa-input-kit.css";

import { useLocale, useTranslations } from "next-intl";
import { submittedEntityOptions } from "@/lib/report/submitted-entities";
import { cn } from "@/lib/utils/cn";

function bilingualLabel(enLabel: string, arLabel: string, locale: string) {
  return locale === "ar" ? arLabel : enLabel;
}

export function ReportCoverForm({
  reportTitle,
  onReportTitleChange,
  submittedTo,
  onSubmittedToChange,
  attention,
  onAttentionChange,
  subjectLine,
  onSubjectLineChange,
  executiveSummary,
  onExecutiveSummaryChange,
}: {
  reportTitle: string;
  onReportTitleChange: (v: string) => void;
  submittedTo: string;
  onSubmittedToChange: (v: string) => void;
  attention: string;
  onAttentionChange: (v: string) => void;
  subjectLine: string;
  onSubjectLineChange: (v: string) => void;
  executiveSummary: string;
  onExecutiveSummaryChange: (v: string) => void;
}) {
  const t = useTranslations("report");
  const locale = useLocale();
  const entities = submittedEntityOptions(locale);

  return (
    <div className="create-report-cover">
      <div className="create-report-cover__row">
        <CoverField
          id="report-title"
          label={bilingualLabel(
            t("fieldReportTitle"),
            t("fieldReportTitleAr"),
            locale,
          )}
          value={reportTitle}
          onChange={onReportTitleChange}
          locale={locale}
        />
        <div className="ssa-field create-report-cover__field">
          <div className="ssa-field__label-row">
            <label className="ssa-field__label" htmlFor="report-submitted-to">
              {bilingualLabel(
                t("fieldSubmittedTo"),
                t("fieldSubmittedToAr"),
                locale,
              )}
            </label>
          </div>
          <div className="ssa-field__control ssa-field__control--select">
            <select
              id="report-submitted-to"
              className="ssa-input ssa-input--sm ssa-select"
              dir={locale === "ar" ? "rtl" : "ltr"}
              value={submittedTo}
              onChange={(e) => onSubmittedToChange(e.target.value)}
              required
            >
              <option value="">{t("submittedEntityPlaceholder")}</option>
              {entities.map((o) => (
                <option key={o.id} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <CoverField
          id="report-attention"
          label={bilingualLabel(
            t("fieldAttention"),
            t("fieldAttentionAr"),
            locale,
          )}
          value={attention}
          onChange={onAttentionChange}
          locale={locale}
        />
      </div>
      <div className="create-report-cover__row create-report-cover__row--pair">
        <CoverField
          id="report-subject-line"
          multiline
          className="create-report-cover__subject"
          label={bilingualLabel(t("fieldSubject"), t("fieldSubjectAr"), locale)}
          value={subjectLine}
          onChange={onSubjectLineChange}
          locale={locale}
        />
        <CoverField
          id="report-executive-summary"
          multiline
          className="create-report-cover__executive-summary"
          label={bilingualLabel(
            t("fieldExecutiveSummary"),
            t("fieldExecutiveSummaryAr"),
            locale,
          )}
          value={executiveSummary}
          onChange={onExecutiveSummaryChange}
          locale={locale}
        />
      </div>
    </div>
  );
}

function CoverField({
  id,
  label,
  value,
  onChange,
  locale,
  multiline = false,
  className,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  locale: string;
  multiline?: boolean;
  className?: string;
}) {
  return (
    <div
      className={
        multiline
          ? cn("ssa-field executive-report-cover-field--subject", className)
          : cn("ssa-field create-report-cover__field", className)
      }
    >
      <div className="ssa-field__label-row">
        <label className="ssa-field__label" htmlFor={id}>
          {label}
        </label>
      </div>
      {multiline ? (
        <textarea
          id={id}
          className="ssa-input ssa-textarea executive-report-cover-field__subject-input"
          dir={locale === "ar" ? "rtl" : "ltr"}
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <div className="ssa-field__control">
          <input
            id={id}
            type="text"
            className="ssa-input ssa-input--sm"
            dir={locale === "ar" ? "rtl" : "ltr"}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      )}
    </div>
  );
}