"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Search360Result } from "@/types/360.types";
import {
  buildHouseholdOrbit,
  buildIndividualOrbit,
} from "@/lib/orbit/build-orbit-sections";
import { useOrbitDashboardCopy } from "@/lib/orbit/use-orbit-dashboard-copy";
import { ExecutiveOrbitView } from "./ExecutiveOrbitView";
import { OrbitSubjectStrip } from "./OrbitSubjectStrip";
import { DashboardTabsNav, type TabId } from "./DashboardTabsNav";
import { IndividualViewContainer } from "./IndividualViewContainer";
import { HouseholdViewContainer } from "./HouseholdViewContainer";
import { DetailPanelShell } from "@/components/dashboard-360/detail/DetailPanelShell";
import "@/styles/executive-360.css";
import "@/styles/executive-360-detail.css";
import "@/styles/ssa-portal-header.css";
import {
  remapIndividualDetailNavigation,
  coerceIndividualActiveTab,
} from "@/lib/360/individual-detail-tabs";
import {
  readPersistedExecutive360View,
  writePersistedExecutive360View,
  type Executive360LayoutMode,
} from "@/lib/360/executive-360-view-persist";
import { Executive360FabRail } from "@/components/dashboard-360/Executive360FabRail";
import { ExecutiveOrbitModuleGrid } from "@/components/dashboard-360/ExecutiveOrbitModuleGrid";
import { Executive360StandardView } from "@/components/dashboard-360/Executive360StandardView";
import {
  executiveScrollBehavior,
  scheduleExecutiveOrbitScroll,
} from "@/lib/scroll/executive-scroll-into-view";
import { pickLocalized } from "@/lib/utils/localized";
import {
  useRegisterExecutive360ReportBridge,
  type Executive360ReportSnapshot,
} from "@/providers/Executive360ReportBridge";

export function Executive360ResultView({ result }: { result: Search360Result }) {
  const locale = useLocale();
  const tOrbit = useTranslations("orbit");
  const copy = useOrbitDashboardCopy();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [detailSubTab, setDetailSubTab] = useState<string | undefined>();
  const [layoutMode, setLayoutMode] =
    useState<Executive360LayoutMode>("consolidated");
  const restoredViewKeyRef = useRef<string | null>(null);

  const subjectKey = useMemo(
    () =>
      result.view === "individual"
        ? `eid:${result.payload.profile.eid}`
        : `app:${result.payload.applicationNumber}`,
    [result],
  );

  useEffect(() => {
    if (restoredViewKeyRef.current === subjectKey) return;
    restoredViewKeyRef.current = subjectKey;
    const saved = readPersistedExecutive360View(subjectKey);
    if (saved?.activeTab) {
      const tab =
        result.view === "individual"
          ? coerceIndividualActiveTab(saved.activeTab)
          : saved.activeTab;
      setActiveTab(tab);
    }
    const restoredLayout = saved?.layoutMode ?? "consolidated";
    if (saved?.layoutMode) {
      setLayoutMode(saved.layoutMode);
    }
    if (saved?.detailSubTab && restoredLayout !== "standard") {
      let subTab = saved.detailSubTab;
      if (result.view === "individual" && saved.activeTab) {
        subTab =
          remapIndividualDetailNavigation(saved.activeTab, saved.detailSubTab)
            .subTab ?? subTab;
      }
      setDetailSubTab(subTab);
    }
    if (restoredLayout === "standard") {
      scheduleExecutiveOrbitScroll(executiveScrollBehavior());
    }
  }, [subjectKey, result.view]);

  useEffect(() => {
    writePersistedExecutive360View(subjectKey, {
      activeTab,
      detailSubTab,
      layoutMode,
    });
  }, [subjectKey, activeTab, detailSubTab, layoutMode]);

  const orbitModel = useMemo(() => {
    if (result.view === "individual") {
      return buildIndividualOrbit(result.payload, locale, copy);
    }
    return buildHouseholdOrbit(result.payload, locale, copy);
  }, [result, locale, copy]);


  const navigateToTab = useCallback(
    (tab: TabId, subTab?: string) => {
      const navTarget =
        result.view === "individual"
          ? remapIndividualDetailNavigation(tab, subTab)
          : { tab, subTab };
      setActiveTab(navTarget.tab);
      setDetailSubTab(navTarget.subTab);

      const scrollToPanel = () => {
        const root = document.documentElement;
        const offsetRaw = getComputedStyle(root).getPropertyValue(
          "--executive-scroll-offset",
        );
        const stickyNav = document.querySelector(".ssp-mainnav-bar.is-stuck");
        const navHeight = stickyNav?.getBoundingClientRect().height ?? 0;
        const baseOffset = Number.parseFloat(offsetRaw) || 88;
        const offset = baseOffset + (navHeight > 0 ? navHeight : 0);

        if (layoutMode === "standard") {
          const section = document.getElementById(
            `executive-standard-section-${navTarget.tab}`,
          );
          if (section) {
            const top =
              section.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
          }
          if (navTarget.subTab) {
            document
              .getElementById(`detail-subtab-panel-${navTarget.subTab}`)
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
          }
          return;
        }

        const detailSection = document.getElementById("dashboard-detail-tabs");
        const panel = document.getElementById("executive-tab-panel");
        const contentStart =
          panel?.querySelector<HTMLElement>("[data-executive-tab-content]") ??
          panel?.querySelector<HTMLElement>(".executive-detail-lined-tabs") ??
          panel;

        const scrollTarget = detailSection ?? contentStart ?? panel;
        if (scrollTarget) {
          const top =
            scrollTarget.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
        }

        document.getElementById(`executive-tab-${navTarget.tab}`)?.focus({
          preventScroll: true,
        });

        if (navTarget.subTab) {
          window.requestAnimationFrame(() => {
            document
              .getElementById(`detail-subtab-${navTarget.subTab}`)
              ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
            document
              .getElementById(`detail-subtab-panel-${navTarget.subTab}`)
              ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
          });
        }
      };

      window.setTimeout(() => {
        window.requestAnimationFrame(scrollToPanel);
      }, 60);
      window.setTimeout(scrollToPanel, 280);
      if (navTarget.subTab) {
        window.setTimeout(scrollToPanel, 520);
      }
    },
    [layoutMode, result.view],
  );

  const clearDetailSubTab = useCallback(() => {
    setDetailSubTab(undefined);
  }, []);

  const reportSnapshot = useMemo((): Executive360ReportSnapshot | null => {
    if (result.view === "individual") {
      const p = result.payload.profile;
      return {
        view: "individual",
        subjectId: p.eid,
        subjectKey: `eid:${p.eid}`,
        displayName: pickLocalized(p.fullName, locale),
        activeTab,
      };
    }
    const hoh = pickLocalized(result.payload.hohName, locale);
    return {
      view: "household",
      subjectId: result.payload.applicationNumber,
      subjectKey: `app:${result.payload.applicationNumber}`,
      displayName: copy.householdDisplayName(hoh),
      activeTab,
    };
  }, [result, locale, activeTab, copy]);

  useRegisterExecutive360ReportBridge(reportSnapshot, navigateToTab);

  const handleLayoutModeChange = useCallback(
    (next: Executive360LayoutMode) => {
      setLayoutMode(next);
      if (next === "consolidated") {
        scheduleExecutiveOrbitScroll(executiveScrollBehavior());
        return;
      }
      setDetailSubTab(undefined);
      scheduleExecutiveOrbitScroll(executiveScrollBehavior());
    },
    [],
  );

  return (
    <div className="executive-360-result space-y-8">
      <Executive360FabRail
        layoutMode={layoutMode}
        onLayoutChange={handleLayoutModeChange}
        result={result}
        view={result.view}
        activeTab={activeTab}
        onNavigateTab={navigateToTab}
      />

      <div
        id="executive-orbit-section"
        className="executive-360-result__section orbit-result-block space-y-3"
      >
        <OrbitSubjectStrip result={result} />
        {layoutMode === "consolidated" ? (
          <div id="executive-orbit-stage" className="orbit-simulator-stage">
            <ExecutiveOrbitView
              model={orbitModel}
              onOpenTab={navigateToTab}
            />
          </div>
        ) : (
          <ExecutiveOrbitModuleGrid
            model={orbitModel}
            onOpenSection={navigateToTab}
          />
        )}
      </div>

      {layoutMode === "consolidated" ? (
        <div
          id="dashboard-detail-tabs"
          className="executive-360-result__section executive-360-result__section--delay space-y-4"
        >
          <h2 className="text-base font-semibold text-[var(--ssa-earth)] dark:text-[var(--text-primary)]">
            {tOrbit("detailSections")}
          </h2>
          <DashboardTabsNav
            variant={result.view}
            active={activeTab}
            onChange={setActiveTab}
          />
          <DetailPanelShell>
            <div
              id="executive-tab-panel"
              className="executive-tab-panel"
              role="tabpanel"
              aria-labelledby={`executive-tab-${activeTab}`}
            >
              {result.view === "individual" ? (
                <IndividualViewContainer
                  data={result.payload}
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                  onNavigateTab={navigateToTab}
                  detailSubTab={detailSubTab}
                  onDetailSubTabHandled={clearDetailSubTab}
                  hideChrome
                />
              ) : (
                <HouseholdViewContainer
                  data={result.payload}
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                  onNavigateTab={navigateToTab}
                  detailSubTab={detailSubTab}
                  onDetailSubTabHandled={clearDetailSubTab}
                  hideChrome
                />
              )}
            </div>
          </DetailPanelShell>
        </div>
      ) : (
        <div
          id="dashboard-detail-tabs"
          className="executive-360-result__section executive-360-result__section--delay"
        >
          <Executive360StandardView
            result={result}
            onNavigateTab={navigateToTab}
          />
        </div>
      )}
    </div>
  );
}