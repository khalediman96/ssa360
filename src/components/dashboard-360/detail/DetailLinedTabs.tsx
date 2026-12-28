"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type DetailLinedTab = {
  id: string;
  label: string;
};

export type DetailLinedTabsLayout = "tabbed" | "stacked";

export function DetailLinedTabs({
  tabs,
  active,
  onChange,
  ariaLabel,
  children,
  layout = "tabbed",
  panels,
  className,
}: {
  tabs: DetailLinedTab[];
  active: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  children?: ReactNode;
  layout?: DetailLinedTabsLayout;
  panels?: Record<string, ReactNode>;
  className?: string;
}) {
  if (layout === "stacked" && panels) {
    return (
      <div
        className={cn(
          "executive-detail-lined-tabs executive-detail-lined-tabs--stacked",
          className,
        )}
      >
        {tabs.map((tab) => (
          <section
            key={tab.id}
            id={`detail-subtab-panel-${tab.id}`}
            className="executive-360-standard-subsection"
            aria-labelledby={`detail-subtab-heading-${tab.id}`}
          >
            <h3
              id={`detail-subtab-heading-${tab.id}`}
              className="executive-360-standard-subsection__title"
            >
              {tab.label}
            </h3>
            <div className="executive-detail-lined-tabs__panel">{panels[tab.id]}</div>
          </section>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("executive-detail-lined-tabs", className)}>
      <nav
        className="ssp-mainnav executive-detail-lined-tabs__nav"
        role="tablist"
        aria-label={ariaLabel}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`detail-subtab-${tab.id}`}
            aria-selected={active === tab.id}
            aria-controls={`detail-subtab-panel-${tab.id}`}
            className={cn(
              "ssp-mainnav__link executive-detail-lined-tabs__link",
              active === tab.id && "is-active",
            )}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      <div
        key={active}
        id={`detail-subtab-panel-${active}`}
        role="tabpanel"
        aria-labelledby={`detail-subtab-${active}`}
        className="executive-detail-lined-tabs__panel executive-tab-content-transition"
      >
        {children}
      </div>
    </div>
  );
}