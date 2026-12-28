"use client";

import { OrbitSectionIcon } from "@/lib/orbit/orbit-section-icons";
import type { OrbitSection } from "@/lib/orbit/orbit-types";

export function OrbitModuleCardContent({ section }: { section: OrbitSection }) {
  const preview = section.subtext ? null : section.rows[0];

  return (
    <div className="orbit-tilted-card__face-inner">
      <span className="orbit-tilted-card__badge" aria-hidden>
        <OrbitSectionIcon
          sectionId={section.id}
          illustrationSrc={section.illustrationSrc}
          className="orbit-tilted-card__icon orbit-tilted-card__illustration"
        />
      </span>
      <div className="orbit-tilted-card__copy">
        <p className="orbit-tilted-card__title">{section.title}</p>
        <p className="orbit-tilted-card__headline">{section.headline}</p>
        {section.subtext ? (
          <p className="orbit-tilted-card__subtext">{section.subtext}</p>
        ) : null}
        {preview ? (
          <div className="orbit-tilted-card__preview tabular-nums">
            <span className="orbit-tilted-card__preview-label">
              {preview.label}
            </span>
            <span className="orbit-tilted-card__preview-value">
              {preview.value}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}