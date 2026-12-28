"use client";

import type { CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { wrapAedDisplay } from "@/components/ui/AedDisplay";
import {
  EXECUTIVE_PROGRAM_LOGO_ILLUSTRATION_CLASS,
  EXECUTIVE_PROGRAM_LOGO_MAWAHIB_CLASS,
} from "@/lib/360/executive-summary-illustrations";

export type ExecutiveSummaryGridItem = {
  id: string;
  label: string;
  value: string;
  /** When set, rendered instead of `value` (e.g. SLA RAG meter). */
  valueContent?: React.ReactNode;
  valueTone?: "positive" | "negative" | "warning";
  /** Applicant / HOH portrait from `/assets/images` */
  avatarSrc?: string;
  illustrationSrc?: string;
  illustrationClassName?: string;
  /** Fallback when no kit illustration is mapped */
  icon?: LucideIcon;
  fillRemaining?: boolean;
};

export function ExecutiveSummaryIconGrid({
  items,
  className,
  style,
  ariaLabel = "Executive summary",
}: {
  items: ExecutiveSummaryGridItem[];
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
}) {
  return (
    <ul
      className={cn("executive-summary-icon-grid", className)}
      style={style}
      aria-label={ariaLabel}
    >
      {items.map((item) => {
        const isProgramLogo = item.illustrationClassName?.includes(
          EXECUTIVE_PROGRAM_LOGO_ILLUSTRATION_CLASS,
        );
        const isMawahebLogo = item.illustrationClassName?.includes(
          EXECUTIVE_PROGRAM_LOGO_MAWAHIB_CLASS,
        );

        return (
        <li
          key={item.id}
          className={cn(
            "executive-summary-icon-grid__cell",
            item.fillRemaining && "executive-summary-icon-grid__cell--fill",
          )}
        >
          <article className="executive-summary-icon-card">
            <div
              className={cn(
                "executive-summary-icon-card__icon-wrap",
                item.avatarSrc && "executive-summary-icon-card__icon-wrap--avatar",
                isProgramLogo &&
                  "executive-summary-icon-card__icon-wrap--program-logo",
                isMawahebLogo &&
                  "executive-summary-icon-card__icon-wrap--program-logo-mawaheb",
              )}
              aria-hidden
            >
              {item.avatarSrc ? (
                // eslint-disable-next-line @next/next/no-img-element -- kit member avatars
                <img
                  src={item.avatarSrc}
                  alt=""
                  className="executive-summary-icon-card__avatar"
                  width={36}
                  height={36}
                  decoding="async"
                />
              ) : item.illustrationSrc ? (
                // eslint-disable-next-line @next/next/no-img-element -- kit SVG illustrations
                <img
                  src={item.illustrationSrc}
                  alt=""
                  className={cn(
                    "executive-summary-icon-card__illustration",
                    item.illustrationClassName,
                  )}
                  width={isMawahebLogo ? 96 : isProgramLogo ? 80 : 28}
                  height={isMawahebLogo ? 32 : isProgramLogo ? 26 : 28}
                  decoding="async"
                />
              ) : item.icon ? (
                <item.icon
                  className="executive-summary-icon-card__icon"
                  strokeWidth={1.75}
                />
              ) : null}
            </div>
            <div className="executive-summary-icon-card__body">
              <p className="executive-summary-icon-card__label">{item.label}</p>
              {item.valueContent ?? (
                <p
                  className={cn(
                    "executive-summary-icon-card__value",
                    item.valueTone === "positive" &&
                      "executive-summary-icon-card__value--positive",
                    item.valueTone === "negative" &&
                      "executive-summary-icon-card__value--negative",
                    item.valueTone === "warning" &&
                      "executive-summary-icon-card__value--warning",
                  )}
                >
                  {wrapAedDisplay(item.value)}
                </p>
              )}
            </div>
          </article>
        </li>
      );
      })}
    </ul>
  );
}