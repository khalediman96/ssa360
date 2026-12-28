"use client";

import type { ReactNode } from "react";
import { FoldVertical, UnfoldVertical } from "lucide-react";
import { useTranslations } from "next-intl";
import { LiquidToggleGroup } from "@/components/ui/LiquidToggleGroup";
import {
  SectionNavFab,
  type SectionNavItem,
} from "@/components/dashboard-360/SectionNavFab";
import { cn } from "@/lib/utils/cn";

export type CreateReportSectionsExpandMode = "expanded" | "collapsed";

function ToggleIcon({
  children,
  active,
}: {
  children: ReactNode;
  active: boolean;
}) {
  return (
    <span
      className={cn(
        "create-report-sections-toggle__icon",
        active && "create-report-sections-toggle__icon--active",
      )}
    >
      {children}
    </span>
  );
}

export function CreateReportSectionsFabRail({
  mode,
  onChange,
  sectionNavItems,
  onNavigateSection,
}: {
  mode: CreateReportSectionsExpandMode;
  onChange: (mode: CreateReportSectionsExpandMode) => void;
  sectionNavItems: SectionNavItem[];
  onNavigateSection: (id: string) => void;
}) {
  const t = useTranslations("report");

  return (
    <div
      className="create-report-fab-rail executive-360-fab-rail"
      aria-hidden={false}
    >
      <LiquidToggleGroup
        className="executive-360-layout-toggle create-report-sections-toggle"
        buttonClassName="executive-360-layout-toggle__btn"
        value={mode}
        onChange={onChange}
        orientation="vertical"
        ariaLabel={t("sectionsExpandToggleAria")}
        options={[
          {
            id: "expanded",
            label: (
              <ToggleIcon active={mode === "expanded"}>
                <UnfoldVertical
                  className="size-6 shrink-0"
                  strokeWidth={2}
                  aria-hidden
                />
              </ToggleIcon>
            ),
            ariaLabel: t("sectionsExpandAll"),
          },
          {
            id: "collapsed",
            label: (
              <ToggleIcon active={mode === "collapsed"}>
                <FoldVertical
                  className="size-6 shrink-0"
                  strokeWidth={2}
                  aria-hidden
                />
              </ToggleIcon>
            ),
            ariaLabel: t("sectionsCollapseAll"),
          },
        ]}
      />
      <SectionNavFab
        items={sectionNavItems}
        onNavigate={onNavigateSection}
      />
    </div>
  );
}