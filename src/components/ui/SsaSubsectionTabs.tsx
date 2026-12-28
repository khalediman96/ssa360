"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type SsaSubsectionTab = {
  id: string;
  label: string;
};

export type SsaSubsectionTabsLayout = "tabbed" | "stacked";

export function SsaSubsectionTabs({
  tabs,
  active,
  onChange,
  ariaLabel,
  panels,
  layout = "tabbed",
  className,
}: {
  tabs: SsaSubsectionTab[];
  active: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  panels: Record<string, ReactNode>;
  layout?: SsaSubsectionTabsLayout;
  className?: string;
}) {
  if (layout === "stacked") {
    return (
      <div
        className={cn(
          "ssa-subsection-tabs ssa-subsection-tabs--stacked",
          className,
        )}
      >
        {tabs.map((tab) => (
          <section
            key={tab.id}
            id={`ssa-subtab-panel-${tab.id}`}
            className="ssa-detail-subsection-block"
            aria-labelledby={`ssa-subtab-heading-${tab.id}`}
          >
            <h4
              id={`ssa-subtab-heading-${tab.id}`}
              className="executive-overview-subsection__title mb-3"
            >
              {tab.label}
            </h4>
            {panels[tab.id]}
          </section>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("ssa-subsection-tabs", className)} data-ssa-tabs>
      <div
        className="ssa-tabs ssa-tabs--subsection"
        role="tablist"
        aria-label={ariaLabel}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`ssa-subtab-${tab.id}`}
            className={cn("ssa-tabs__tab", active === tab.id && "is-active")}
            aria-selected={active === tab.id}
            aria-controls={`ssa-subtab-panel-${tab.id}`}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          id={`ssa-subtab-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`ssa-subtab-${tab.id}`}
          className="ssa-tabs__panel executive-tab-content-transition"
          hidden={active !== tab.id}
        >
          {panels[tab.id]}
        </div>
      ))}
    </div>
  );
}