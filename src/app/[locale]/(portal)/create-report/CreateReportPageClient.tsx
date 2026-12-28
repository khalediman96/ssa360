"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { RequireDemoRole } from "@/components/role-gateway/RequireDemoRole";
import { ReportCoverForm } from "@/components/create-report/ReportCoverForm";
import { CreateReportSectionList } from "@/components/create-report/CreateReportSectionList";
import { Executive360SearchSkeleton } from "@/components/dashboard-360/Executive360SearchSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { useCreateReportForm } from "@/lib/report/use-create-report-form";
import { ROLE_PERMISSION_MATRIX } from "@/lib/auth/rbac";
import { useDemoSession } from "@/providers/DemoSessionProvider";
import { useCreateReport } from "@/providers/CreateReportProvider";
import { CreateReportScrollToTop } from "@/components/create-report/CreateReportScrollToTop";
import { ReportDraftBanner } from "@/components/create-report/ReportDraftBanner";
import { ReportAutoDraftStatus } from "@/components/create-report/ReportAutoDraftStatus";
import { CreateReportBreadcrumbs } from "@/components/create-report/CreateReportBreadcrumbs";
import {
  CreateReportSectionsFabRail,
  type CreateReportSectionsExpandMode,
} from "@/components/create-report/CreateReportSectionsFabRail";
import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";
import type { SectionNavItem } from "@/components/dashboard-360/SectionNavFab";
import {
  CREATE_REPORT_EXECUTIVE_SUMMARY_KEY,
  createReportBodyKeyFromNavId,
  createReportSectionElementId,
} from "@/lib/report/create-report-section-keys";
import { isGroupIncluded } from "@/lib/report/report-dashboard-groups";
import type { ReportSectionId } from "@/lib/export/executive-report-sections";

const EXECUTIVE_SUMMARY_EXPORT_IDS: ReportSectionId[] = ["executiveKpis"];

type PendingSectionNav = {
  elementId: string;
  bodyKey: string | null;
};
import {
  executiveScrollBehavior,
  scrollElementIntoExecutiveView,
} from "@/lib/scroll/executive-scroll-into-view";
import "@/styles/create-report-page.css";
import "@/styles/executive-360-detail.css";
import "@/styles/executive-360.css";

function CreateReportPageInner() {
  const t = useTranslations("report");
  const tSearch = useTranslations("search");
  const tDashboard = useTranslations("dashboard");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { role } = useDemoSession();
  const { registerPageFooter } = useCreateReport();

  const mode = searchParams.get("mode");
  const eid = searchParams.get("eid");
  const app = searchParams.get("app");
  const activeSubject =
    mode === "eid" && eid
      ? eid
      : mode === "app" && app
        ? app
        : null;

  const pageScrollKey = `${mode}|${eid}|${app}`;

  const returnQuery = useMemo(() => {
    if (!mode) return "";
    const params = new URLSearchParams({ mode });
    if (mode === "eid" && eid) params.set("eid", eid);
    if (mode === "app" && app) params.set("app", app);
    return params.toString();
  }, [mode, eid, app]);

  const backHref = returnQuery
    ? `/executive-360?${returnQuery}`
    : "/executive-360";

  const [sectionsExpandMode, setSectionsExpandMode] =
    useState<CreateReportSectionsExpandMode>("expanded");
  const [bodyOpenByKey, setBodyOpenByKey] = useState<
    Partial<Record<string, boolean>>
  >({});
  const [pendingSectionNav, setPendingSectionNav] =
    useState<PendingSectionNav | null>(null);

  useEffect(() => {
    setBodyOpenByKey({});
  }, [sectionsExpandMode]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pageScrollKey]);

  const bodyOpenForKey = useCallback(
    (key: string) => {
      const override = bodyOpenByKey[key];
      if (override !== undefined) return override;
      return sectionsExpandMode === "expanded";
    },
    [bodyOpenByKey, sectionsExpandMode],
  );

  const flushAutoDraftRef = useRef<() => void>(() => {});

  const setBodyOpenForKey = useCallback((key: string, open: boolean) => {
    setBodyOpenByKey((prev) => ({ ...prev, [key]: open }));
  }, []);

  const onBodyOpenChange = useCallback(
    (key: string, open: boolean) => {
      setBodyOpenForKey(key, open);
      if (!open) flushAutoDraftRef.current();
    },
    [setBodyOpenForKey],
  );

  const scrollToElementId = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (!el) return;
    scrollElementIntoExecutiveView(el, executiveScrollBehavior());
  };

  const form = useCreateReportForm({
    onExportSuccess: () => {
      router.push(backHref);
    },
  });

  flushAutoDraftRef.current = form.flushAutoDraft;

  const sectionNavItems = useMemo((): SectionNavItem[] => {
    if (!form.formReady || !form.result) return [];
    const items: SectionNavItem[] = [
      {
        id: "cover",
        label: t("coverGroupTitle"),
        elementId: "create-report-cover",
      },
      {
        id: CREATE_REPORT_EXECUTIVE_SUMMARY_KEY,
        label: t("orbitSummaryTitle"),
        elementId: createReportSectionElementId(
          CREATE_REPORT_EXECUTIVE_SUMMARY_KEY,
        ),
      },
    ];
    for (const group of form.dashboardGroups) {
      if (!group.available) continue;
      items.push({
        id: group.tabId,
        label: group.label,
        elementId: createReportSectionElementId(group.tabId),
      });
    }
    return items;
  }, [form.dashboardGroups, form.formReady, form.result, t]);

  const includeAndExpandSection = useCallback(
    (bodyKey: string) => {
      if (bodyKey === CREATE_REPORT_EXECUTIVE_SUMMARY_KEY) {
        form.toggleGroup(EXECUTIVE_SUMMARY_EXPORT_IDS, true);
      } else {
        const group = form.dashboardGroups.find((g) => g.tabId === bodyKey);
        if (group) form.toggleGroup(group.sectionIds, true);
      }
      setBodyOpenForKey(bodyKey, true);
    },
    [form.dashboardGroups, form.toggleGroup, setBodyOpenForKey],
  );

  const queueSectionNav = useCallback(
    (elementId: string, bodyKey: string | null) => {
      flushAutoDraftRef.current();
      if (bodyKey) includeAndExpandSection(bodyKey);
      setPendingSectionNav({ elementId, bodyKey });
    },
    [includeAndExpandSection],
  );

  useEffect(() => {
    if (sectionsExpandMode === "collapsed") {
      flushAutoDraftRef.current();
    }
  }, [sectionsExpandMode]);

  const navigateReportSection = useCallback(
    (navId: string) => {
      const target = sectionNavItems.find((item) => item.id === navId);
      if (!target) return;

      const bodyKey =
        navId === "cover" ? null : createReportBodyKeyFromNavId(navId);
      if (navId !== "cover" && !bodyKey) return;

      queueSectionNav(target.elementId, bodyKey);
    },
    [queueSectionNav, sectionNavItems],
  );

  const scrollToReportSection = useCallback(
    (tabId: TabId) => {
      queueSectionNav(createReportSectionElementId(tabId), tabId);
    },
    [queueSectionNav],
  );

  useEffect(() => {
    if (!pendingSectionNav) return;

    const { elementId, bodyKey } = pendingSectionNav;

    if (bodyKey) {
      const included =
        bodyKey === CREATE_REPORT_EXECUTIVE_SUMMARY_KEY
          ? isGroupIncluded(EXECUTIVE_SUMMARY_EXPORT_IDS, form.selectedIds)
          : (() => {
              const group = form.dashboardGroups.find((g) => g.tabId === bodyKey);
              return group
                ? isGroupIncluded(group.sectionIds, form.selectedIds)
                : false;
            })();

      const override = bodyOpenByKey[bodyKey];
      const bodyOpen =
        override !== undefined
          ? override
          : sectionsExpandMode === "expanded";

      if (!included || !bodyOpen) return;
    }

    let cancelled = false;
    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (cancelled) return;
        scrollToElementId(elementId);
        setPendingSectionNav(null);
      });
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
    };
  }, [
    pendingSectionNav,
    bodyOpenByKey,
    sectionsExpandMode,
    form.selectedIds,
    form.dashboardGroups,
  ]);

  const persistDraftRef = useRef(form.persistDraft);
  const exportReportRef = useRef(form.exportReport);
  persistDraftRef.current = form.persistDraft;
  exportReportRef.current = form.exportReport;

  useEffect(() => {
    if (!form.formReady || !form.result) {
      registerPageFooter(null);
      return;
    }
    registerPageFooter({
      backHref,
      onSaveDraft: () => persistDraftRef.current(),
      onExport: () => void exportReportRef.current(),
      exporting: form.exporting,
    });
    return () => registerPageFooter(null);
  }, [
    backHref,
    form.formReady,
    form.result,
    form.exporting,
    registerPageFooter,
  ]);

  useEffect(() => {
    if (!activeSubject) {
      router.replace("/executive-360");
    }
  }, [activeSubject, router]);

  useEffect(() => {
    if (role && !ROLE_PERMISSION_MATRIX[role].canExportData) {
      router.replace("/executive-360");
    }
  }, [role, router]);

  if (!role || !ROLE_PERMISSION_MATRIX[role].canExportData) {
    return null;
  }

  if (!activeSubject) {
    return null;
  }

  if (form.loading || !form.formReady) {
    return (
      <div className="create-report-page">
        <Suspense fallback={null}>
          <CreateReportBreadcrumbs />
        </Suspense>
        <Executive360SearchSkeleton />
      </div>
    );
  }

  if (!form.result || !form.perms) {
    return (
      <div className="create-report-page">
        <Suspense fallback={null}>
          <CreateReportBreadcrumbs />
        </Suspense>
        <EmptyState
        title={tDashboard("emptyTitle")}
        description={
          mode === "eid" ? tSearch("notFoundEid") : tSearch("notFoundApp")
        }
        icon="search"
      />
      </div>
    );
  }

  return (
    <div className="create-report-page">
      <Suspense fallback={null}>
        <CreateReportBreadcrumbs />
      </Suspense>
      <header className="create-report-page__header space-y-2">
        <div className="create-report-page__title-row">
          <Link
            href={backHref}
            className="create-report-page__title-back"
            aria-label={t("backToDashboard")}
          >
            <ArrowLeft className="size-6 shrink-0" strokeWidth={2.25} aria-hidden />
          </Link>
          <h1 className="create-report-page__title">{t("pageTitle")}</h1>
        </div>
        <p className="create-report-page__description">{t("pageDescription")}</p>
      </header>

      {form.draftBannerVisible ? (
        <ReportDraftBanner onDismiss={form.dismissDraftBanner} />
      ) : null}

      {!form.draftBannerVisible ? (
        <ReportAutoDraftStatus visible={form.autoDraftAck} />
      ) : null}

      {form.validation ? (
        <p className="executive-report-sidesheet__validation" role="alert">
          {form.validation}
        </p>
      ) : null}

      <div className="create-report-page__grid">
        <section
          id="create-report-cover"
          className="create-report-page__cover"
          aria-labelledby="create-report-cover-heading"
        >
          <h2 id="create-report-cover-heading" className="executive-report-sections__group-title">
            {t("coverGroupTitle")}
          </h2>
          <ReportCoverForm
            reportTitle={form.reportTitle}
            onReportTitleChange={form.setReportTitle}
            submittedTo={form.submittedTo}
            onSubmittedToChange={form.setSubmittedTo}
            attention={form.attention}
            onAttentionChange={form.setAttention}
            subjectLine={form.subjectLine}
            onSubjectLineChange={form.setSubjectLine}
            executiveSummary={form.executiveSummary}
            onExecutiveSummaryChange={form.setExecutiveSummary}
          />
        </section>

        <section
          className="create-report-page__sections"
          aria-labelledby="create-report-sections-heading"
        >
          <h2 id="create-report-sections-heading" className="executive-report-sections__group-title">
            {t("sectionsGroupTitle")}
          </h2>
          <CreateReportSectionList
            result={form.result}
            groups={form.dashboardGroups}
            selectedIds={form.selectedIds}
            comments={form.comments}
            highlightTabId={form.highlightTabId}
            searchQuery={returnQuery}
            sectionsExpandMode={sectionsExpandMode}
            bodyOpenForKey={bodyOpenForKey}
            onBodyOpenChange={onBodyOpenChange}
            onToggleGroup={form.toggleGroup}
            onGroupCommentChange={form.setGroupComment}
            onSetAllIncluded={form.setAllSectionsIncluded}
            onScrollToDashboardSection={scrollToReportSection}
          />
        </section>
      </div>

      <CreateReportSectionsFabRail
        mode={sectionsExpandMode}
        onChange={setSectionsExpandMode}
        sectionNavItems={sectionNavItems}
        onNavigateSection={navigateReportSection}
      />
      <CreateReportScrollToTop />
    </div>
  );
}

export function CreateReportPageClient() {
  return (
    <RequireDemoRole>
      <Suspense fallback={<Executive360SearchSkeleton />}>
        <CreateReportPageInner />
      </Suspense>
    </RequireDemoRole>
  );
}