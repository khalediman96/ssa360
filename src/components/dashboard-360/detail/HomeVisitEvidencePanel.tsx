"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import type { HomeVisitEvidenceItem } from "@/types/360.types";
import { pickLocalized } from "@/lib/utils/localized";

export function HomeVisitEvidencePanel({
  items,
  locale,
  canView,
}: {
  items: HomeVisitEvidenceItem[];
  locale: string;
  canView: boolean;
}) {
  const t = useTranslations("detail.homeVisits");

  const count = items.length;

  if (count === 0) {
    return (
      <p className="executive-detail-hint text-sm">{t("evidenceCount", { count: 0 })}</p>
    );
  }

  if (!canView) {
    return (
      <p className="executive-detail-hint text-sm">
        {t("evidenceRestricted", { count })}
      </p>
    );
  }

  return (
    <div className="executive-visit-evidence">
      <p className="executive-visit-evidence__count text-sm text-[var(--text-secondary)]">
        {t("evidenceCount", { count })}
      </p>
      <ul className="executive-visit-evidence__grid">
        {items.map((item) => (
          <li key={item.id} className="executive-visit-evidence__item">
            <article className="executive-visit-evidence__card">
              <div className="executive-visit-evidence__thumb-static">
                {item.previewSrc ? (
                  <Image
                    src={item.previewSrc}
                    alt=""
                    width={160}
                    height={120}
                    className="executive-visit-evidence__thumb-img"
                  />
                ) : (
                  <span className="executive-visit-evidence__thumb-fallback" />
                )}
              </div>
              <p className="executive-visit-evidence__thumb-label">
                {pickLocalized(item.title, locale)}
              </p>
              {item.previewSrc ? (
                <a
                  href={item.previewSrc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="executive-visit-evidence__view-link executive-detail-reference-link"
                >
                  {t("evidenceViewLink")}
                </a>
              ) : null}
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}