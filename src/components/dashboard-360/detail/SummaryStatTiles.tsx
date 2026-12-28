"use client";

import type { ReactNode } from "react";
import { ExecutiveSummaryIconGrid } from "@/components/dashboard-360/detail/ExecutiveSummaryIconGrid";
import type { ExecutiveStatIllustrationTheme } from "@/lib/360/executive-summary-illustrations";
import {
  EXECUTIVE_PROGRAM_LOGO_ILLUSTRATION_CLASS,
  executiveProgramLogoIllustrationClassNameForSrc,
  executiveStatIllustrationSrc,
  executiveSummaryIllustrationClassName,
  executiveSummaryIllustrationSrc,
  isExecutiveProgramLogoIllustrationSrc,
} from "@/lib/360/executive-summary-illustrations";
import type { ExecutiveSummaryIconKey } from "@/lib/360/executive-summary-icons";
import { executiveSummaryIcon } from "@/lib/360/executive-summary-icons";
import { cn } from "@/lib/utils/cn";

export type SummaryStatTileItem = {
  label: string;
  value: string;
  valueContent?: ReactNode;
  valueTone?: "positive" | "negative" | "warning";
  iconKey?: ExecutiveSummaryIconKey;
  /** Overrides `iconKey` illustration when set (kit SVG under `/assets/images`). */
  illustrationSrc?: string;
};

export function SummaryStatTiles({
  items,
  illustrationTheme = "generic",
  fullWidth = true,
}: {
  items: SummaryStatTileItem[];
  illustrationTheme?: ExecutiveStatIllustrationTheme;
  /** Evenly stretch KPI cards across the container width. */
  fullWidth?: boolean;
}) {
  const themeIllustrationSrc = executiveStatIllustrationSrc(illustrationTheme);

  return (
    <ExecutiveSummaryIconGrid
      className={fullWidth ? "executive-summary-icon-grid--financial-kpi" : undefined}
      items={items.map((item, index) => {
        const iconKey = item.iconKey;
        const illustrationSrc =
          item.illustrationSrc ??
          (iconKey
            ? executiveSummaryIllustrationSrc(iconKey)
            : themeIllustrationSrc);
        const programLogoClass =
          (iconKey && executiveSummaryIllustrationClassName(iconKey)) ??
          executiveProgramLogoIllustrationClassNameForSrc(illustrationSrc);
        const isProgramLogo =
          programLogoClass === EXECUTIVE_PROGRAM_LOGO_ILLUSTRATION_CLASS ||
          isExecutiveProgramLogoIllustrationSrc(illustrationSrc);

        return {
          id: `${item.label}-${index}`,
          label: item.label,
          value: item.value,
          valueContent: item.valueContent,
          valueTone: item.valueTone,
          illustrationSrc,
          illustrationClassName: isProgramLogo
            ? EXECUTIVE_PROGRAM_LOGO_ILLUSTRATION_CLASS
            : iconKey || item.illustrationSrc
              ? "executive-summary-icon-card__illustration--kit-kpi"
              : undefined,
          icon: iconKey ? executiveSummaryIcon(iconKey) : undefined,
        };
      })}
    />
  );
}