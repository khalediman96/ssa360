"use client";

import { useEffect, useMemo, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Search360Result } from "@/types/360.types";
import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";
import type { ReportSectionId } from "@/lib/export/executive-report-sections";
import type { ReportDashboardGroup } from "@/lib/report/report-dashboard-groups";
import {
  groupComment,
  isGroupIncluded,
} from "@/lib/report/report-dashboard-groups";
import {
  buildHouseholdOrbit,
  buildIndividualOrbit,
} from "@/lib/orbit/build-orbit-sections";
import { useOrbitDashboardCopy } from "@/lib/orbit/use-orbit-dashboard-copy";
import { ExecutiveOrbitModuleGrid } from "@/components/dashboard-360/ExecutiveOrbitModuleGrid";
import { cn } from "@/lib/utils/cn";
import { ReportSectionIncludeCheckbox } from "@/components/create-report/ReportSectionIncludeCheckbox";
import { ReportSectionBodyToggle } from "@/components/create-report/ReportSectionBodyToggle";
import { SectionExecutiveComment } from "@/components/create-report/SectionExecutiveComment";
import { ReportTabPreview } from "@/components/create-report/ReportTabPreview";
import type { CreateReportSectionsExpandMode } from "@/components/create-report/CreateReportSectionsFabRail";
import {
  CREATE_REPORT_EXECUTIVE_SUMMARY_KEY,
  createReportSectionElementId,
} from "@/lib/report/create-report-section-keys";
import "@/styles/orbit.css";

const EXECUTIVE_SUMMARY_SECTION_IDS: ReportSectionId[] = ["executiveKpis"];

export function CreateReportSectionList({
  result,
  groups,
  selectedIds,
  comments,
  highlightTabId,
  searchQuery,
  sectionsExpandMode = "expanded",
  bodyOpenForKey,
  onBodyOpenChange,
  onToggleGroup,
  onGroupCommentChange,
  onSetAllIncluded,
  onScrollToDashboardSection,
}: {
  result: Search360Result;
  groups: ReportDashboardGroup[];
  selectedIds: Set<ReportSectionId>;
  comments: Partial<Record<ReportSectionId, string>>;
  highlightTabId?: TabId;
  searchQuery: string;
  sectionsExpandMode?: CreateReportSectionsExpandMode;
  bodyOpenForKey: (key: string) => boolean;
  onBodyOpenChange: (key: string, open: boolean) => void;
  onToggleGroup: (sectionIds: ReportSectionId[], included: boolean) => void;
  onGroupCommentChange: (sectionIds: ReportSectionId[], value: string) => void;
  onSetAllIncluded: (included: boolean) => void;
  onScrollToDashboardSection: (tabId: TabId) => void;
}) {
  const t = useTranslations("report");
  const availableGroups = groups.filter((g) => g.available);

  const allExportIds = useMemo(() => {
    const ids = new Set<ReportSectionId>(EXECUTIVE_SUMMARY_SECTION_IDS);
    for (const group of availableGroups) {
      for (const id of group.sectionIds) ids.add(id);
    }
    return [...ids];
  }, [availableGroups]);

  const allIncluded =
    allExportIds.length > 0 && allExportIds.every((id) => selectedIds.has(id));
  const someIncluded = allExportIds.some((id) => selectedIds.has(id));
  const includeAllRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const node = includeAllRef.current;
    if (node) node.indeterminate = someIncluded && !allIncluded;
  }, [someIncluded, allIncluded]);

  return (
    <section
      className="executive-report-sections create-report-sections"
      aria-label={t("sectionsGroupTitle")}
    >
      <div className="executive-report-sections__toolbar create-report-sections__toolbar">
        <label className="create-report-sections__include-all">
          <input
            ref={includeAllRef}
            type="checkbox"
            className="executive-report-section-row__checkbox"
            checked={allIncluded}
            onChange={(e) => onSetAllIncluded(e.target.checked)}
          />
          <span>{t("includeAllSections")}</span>
        </label>
        <p className="executive-report-sections__hint">{t("sectionsHint")}</p>
        <p className="create-report-sections__persist-hint">
          {t("sectionsCommentPersistHint")}
        </p>
      </div>
      <ul className="create-report-sections__list">
        <ExecutiveSummarySectionCard
          result={result}
          included={isGroupIncluded(EXECUTIVE_SUMMARY_SECTION_IDS, selectedIds)}
          bodyOpen={
            isGroupIncluded(EXECUTIVE_SUMMARY_SECTION_IDS, selectedIds) &&
            bodyOpenForKey(CREATE_REPORT_EXECUTIVE_SUMMARY_KEY)
          }
          comment={groupComment(EXECUTIVE_SUMMARY_SECTION_IDS, comments)}
          onToggleInclude={(next) => {
            onToggleGroup(EXECUTIVE_SUMMARY_SECTION_IDS, next);
            if (next) {
              onBodyOpenChange(CREATE_REPORT_EXECUTIVE_SUMMARY_KEY, true);
            }
          }}
          onToggleBody={() =>
            onBodyOpenChange(
              CREATE_REPORT_EXECUTIVE_SUMMARY_KEY,
              !bodyOpenForKey(CREATE_REPORT_EXECUTIVE_SUMMARY_KEY),
            )
          }
          onCommentChange={(v) =>
            onGroupCommentChange(EXECUTIVE_SUMMARY_SECTION_IDS, v)
          }
          onScrollToSection={onScrollToDashboardSection}
        />
        {availableGroups.map((group) => (
          <DashboardSectionCard
            key={group.tabId}
            group={group}
            result={result}
            included={isGroupIncluded(group.sectionIds, selectedIds)}
            bodyOpen={
              isGroupIncluded(group.sectionIds, selectedIds) &&
              bodyOpenForKey(group.tabId)
            }
            comment={groupComment(group.sectionIds, comments)}
            highlight={group.tabId === highlightTabId}
            searchQuery={searchQuery}
            onToggleInclude={(next) => {
              onToggleGroup(group.sectionIds, next);
              if (next) onBodyOpenChange(group.tabId, true);
            }}
            onToggleBody={() =>
              onBodyOpenChange(group.tabId, !bodyOpenForKey(group.tabId))
            }
            onCommentChange={(v) => onGroupCommentChange(group.sectionIds, v)}
          />
        ))}
      </ul>
    </section>
  );
}

function ExecutiveSummarySectionCard({
  result,
  included,
  bodyOpen,
  comment,
  onToggleInclude,
  onToggleBody,
  onCommentChange,
  onScrollToSection,
}: {
  result: Search360Result;
  included: boolean;
  bodyOpen: boolean;
  comment: string;
  onToggleInclude: (next: boolean) => void;
  onToggleBody: () => void;
  onCommentChange: (v: string) => void;
  onScrollToSection: (tabId: TabId) => void;
}) {
  const t = useTranslations("report");
  const locale = useLocale();
  const copy = useOrbitDashboardCopy();
  const sectionLabel = t("orbitSummaryTitle");
  const inputId = "report-group-orbit-summary";

  const orbitModel = useMemo(() => {
    if (result.view === "individual") {
      return buildIndividualOrbit(result.payload, locale, copy);
    }
    return buildHouseholdOrbit(result.payload, locale, copy);
  }, [result, locale, copy]);

  return (
    <li
      id={createReportSectionElementId(CREATE_REPORT_EXECUTIVE_SUMMARY_KEY)}
      className={cn(
        "create-report-section-card",
        included && "create-report-section-card--included",
        !included && "create-report-section-card--excluded",
        included && !bodyOpen && "create-report-section-card--body-collapsed",
      )}
    >
      <SectionCardHeader
        inputId={inputId}
        sectionLabel={sectionLabel}
        included={included}
        bodyOpen={bodyOpen}
        onToggleInclude={onToggleInclude}
        onToggleBody={onToggleBody}
        titleAs="h3"
      />

      {included && bodyOpen ? (
        <div className="create-report-section-card__body">
          <div className="create-report-orbit-summary__body">
            <ExecutiveOrbitModuleGrid
              model={orbitModel}
              onOpenSection={(tab) => onScrollToSection(tab)}
            />
          </div>
          <SectionExecutiveComment
            inputId={inputId}
            value={comment}
            onChange={onCommentChange}
          />
        </div>
      ) : null}
    </li>
  );
}

function DashboardSectionCard({
  group,
  result,
  included,
  bodyOpen,
  comment,
  highlight,
  searchQuery,
  onToggleInclude,
  onToggleBody,
  onCommentChange,
}: {
  group: ReportDashboardGroup;
  result: Search360Result;
  included: boolean;
  bodyOpen: boolean;
  comment: string;
  highlight: boolean;
  searchQuery: string;
  onToggleInclude: (next: boolean) => void;
  onToggleBody: () => void;
  onCommentChange: (v: string) => void;
}) {
  const t = useTranslations("report");
  const rowRef = useRef<HTMLLIElement | null>(null);
  const inputId = `report-group-${group.tabId}`;

  useEffect(() => {
    if (!highlight || !rowRef.current) return;
    const node = rowRef.current;
    window.requestAnimationFrame(() => {
      node.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }, [highlight]);

  const dashboardHash = searchQuery
    ? `/executive-360?${searchQuery}#executive-standard-section-${group.tabId}`
    : null;

  return (
    <li
      ref={rowRef}
      id={createReportSectionElementId(group.tabId)}
      className={cn(
        "create-report-section-card",
        included && "create-report-section-card--included",
        !included && "create-report-section-card--excluded",
        included && !bodyOpen && "create-report-section-card--body-collapsed",
      )}
    >
      <SectionCardHeader
        inputId={inputId}
        sectionLabel={group.label}
        included={included}
        bodyOpen={bodyOpen}
        onToggleInclude={onToggleInclude}
        onToggleBody={onToggleBody}
        dashboardHash={dashboardHash}
        dashboardLinkLabel={t("openOnDashboard")}
        titleAs="h3"
        title={group.label}
      />

      {included && bodyOpen ? (
        <div className="create-report-section-card__body">
          <div className="create-report-section-card__preview">
            <ReportTabPreview tabId={group.tabId} result={result} />
          </div>
          <SectionExecutiveComment
            inputId={inputId}
            value={comment}
            onChange={onCommentChange}
          />
        </div>
      ) : null}
    </li>
  );
}

function SectionCardHeader({
  inputId,
  sectionLabel,
  included,
  bodyOpen,
  onToggleInclude,
  onToggleBody,
  titleAs,
  title,
  dashboardHash,
  dashboardLinkLabel,
}: {
  inputId: string;
  sectionLabel: string;
  included: boolean;
  bodyOpen: boolean;
  onToggleInclude: (next: boolean) => void;
  onToggleBody: () => void;
  titleAs: "h2" | "h3";
  title?: string;
  dashboardHash?: string | null;
  dashboardLinkLabel?: string;
}) {
  const Heading = titleAs;
  const headingText = title ?? sectionLabel;

  return (
    <div className="create-report-section-card__header">
      <div className="create-report-section-card__leading">
        <ReportSectionIncludeCheckbox
          inputId={`${inputId}-include`}
          included={included}
          sectionLabel={sectionLabel}
          onToggle={onToggleInclude}
        />
        {included ? (
          <ReportSectionBodyToggle
            bodyOpen={bodyOpen}
            sectionLabel={sectionLabel}
            onToggle={onToggleBody}
          />
        ) : null}
      </div>
      <div className="create-report-section-card__title-wrap">
        <Heading className="create-report-section-card__title">
          {headingText}
        </Heading>
        {dashboardHash && dashboardLinkLabel ? (
          <Link
            href={dashboardHash}
            className="create-report-section-card__dashboard-link"
          >
            {dashboardLinkLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}