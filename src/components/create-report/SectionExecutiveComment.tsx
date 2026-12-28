"use client";

import { useLocale, useTranslations } from "next-intl";

export function SectionExecutiveComment({
  inputId,
  value,
  onChange,
}: {
  inputId: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useTranslations("report");
  const locale = useLocale();

  return (
    <div className="create-report-section-card__comment create-report-section-card__comment--open">
      <div className="ssa-field create-report-section-card__comment-field">
        <div className="ssa-field__label-row">
          <label className="ssa-field__label" htmlFor={`${inputId}-comment`}>
            {t("commentLabel")}
          </label>
        </div>
        <textarea
          id={`${inputId}-comment`}
          className="ssa-input ssa-textarea executive-report-section-row__textarea"
          dir={locale === "ar" ? "rtl" : "ltr"}
          placeholder={t("commentPlaceholder")}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}