"use client";

import { useTranslations } from "next-intl";
import { getOrbitNodePositions } from "@/lib/orbit/orbit-types";
import "@/styles/executive-360.css";

const ORBIT_CARD_PLACEHOLDERS = 10;
const SKELETON_ORBIT_POSITIONS = getOrbitNodePositions(ORBIT_CARD_PLACEHOLDERS);

const STRIP_COLUMN_BARS = [
  ["h-5 w-28", "h-4 w-24", "h-4 w-32", "h-4 w-36"],
  ["h-5 w-36", "h-4 w-40", "h-4 w-44", "h-4 w-40"],
  ["h-5 w-28", "h-7 w-24", "h-7 w-28", "h-7 w-24"],
  ["h-4 w-32", "h-4 w-40"],
] as const;

export function Executive360SearchSkeleton() {
  const t = useTranslations("search");

  return (
    <div
      className="executive-360-skeleton space-y-8"
      aria-busy="true"
      aria-live="polite"
      aria-label={t("loadingLabel")}
    >
      <div className="executive-360-skeleton__orbit-block space-y-3">
        <div className="executive-360-skeleton__strip ssa-surface-card">
          <div className="executive-360-skeleton__strip-main">
            <div
              className="skeleton-bar executive-360-skeleton__avatar"
              aria-hidden
            />
            <div className="executive-360-skeleton__strip-columns">
              {STRIP_COLUMN_BARS.map((bars, colIndex) => (
                <div
                  key={colIndex}
                  className="executive-360-skeleton__strip-col"
                >
                  {bars.map((barClass, i) => (
                    <div
                      key={i}
                      className={`skeleton-bar ${barClass} max-w-full`}
                      aria-hidden
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="executive-360-skeleton__stage orbit-simulator-stage">
          <div
            className="executive-360-skeleton__stage-hub skeleton-bar"
            aria-hidden
          />
          {SKELETON_ORBIT_POSITIONS.map(([x, y], i) => (
            <div
              key={i}
              className="executive-360-skeleton__orbit-card skeleton-bar"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                animationDelay: `${i * 0.055}s`,
              }}
              aria-hidden
            />
          ))}
        </div>
      </div>

      <div className="executive-360-skeleton__detail space-y-4">
        <div className="skeleton-bar h-5 w-48" />
        <div className="executive-360-skeleton__tabs">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="skeleton-bar h-9 w-24 shrink-0" />
          ))}
        </div>
        <div className="skeleton-bar executive-360-skeleton__panel" />
      </div>
    </div>
  );
}