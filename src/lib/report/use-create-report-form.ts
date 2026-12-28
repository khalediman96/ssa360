"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import type { Search360Result } from "@/types/360.types";
import { pickLocalized } from "@/lib/utils/localized";
import { ROLE_PERMISSION_MATRIX } from "@/lib/auth/rbac";
import { readPersistedExecutive360View } from "@/lib/360/executive-360-view-persist";
import {
  dashboardTabToHighlightSection,
  defaultSelectedSectionIdsForView,
  type ReportSectionId,
} from "@/lib/export/executive-report-sections";
import {
  applyGroupComment,
  applyGroupIncluded,
  buildReportDashboardGroups,
  highlightTabIdFromSection,
  normalizeSelectedIdsToGroups,
} from "@/lib/report/report-dashboard-groups";
import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";
import { executive360AttachmentFilename } from "@/lib/export/executive-360-export-filename";
import {
  readReportDraft,
  writeReportDraft,
} from "@/lib/report/create-report-draft";
import {
  appendExportHistory,
  generateReportNumber,
  listExportHistory,
} from "@/lib/report/export-history";
import { useExecutive360ReportBridge } from "@/providers/Executive360ReportBridge";
import { useDemoSession } from "@/providers/DemoSessionProvider";
import { useReportAutoDraft } from "@/lib/report/use-report-auto-draft";

function displayNameFromResult(result: Search360Result, locale: string): string {
  if (result.view === "individual") {
    return pickLocalized(result.payload.profile.fullName, locale);
  }
  return pickLocalized(result.payload.hohName, locale);
}

export function useCreateReportForm({
  onExportSuccess,
}: {
  onExportSuccess?: () => void;
}) {
  const t = useTranslations("report");
  const tPortal = useTranslations("portal");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const { role, pushAudit } = useDemoSession();
  const { getSnapshot } = useExecutive360ReportBridge();

  const mode = searchParams.get("mode");
  const eid = searchParams.get("eid");
  const app = searchParams.get("app");
  const exportMode = mode === "app" ? "app" : "eid";
  const activeSubject =
    mode === "eid" && eid
      ? eid
      : mode === "app" && app
        ? app
        : null;
  const subjectKey =
    mode === "eid" && eid
      ? `eid:${eid}`
      : mode === "app" && app
        ? `app:${app}`
        : "";
  const queryKey = `${mode}|${eid}|${app}|${role}`;

  const [result, setResult] = useState<Search360Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [reportTitle, setReportTitle] = useState("");
  const [submittedTo, setSubmittedTo] = useState("");
  const [attention, setAttention] = useState("");
  const [subjectLine, setSubjectLine] = useState("");
  const [executiveSummary, setExecutiveSummary] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<ReportSectionId>>(
    () => new Set(),
  );
  const [comments, setComments] = useState<
    Partial<Record<ReportSectionId, string>>
  >({});
  const [validation, setValidation] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [draftBannerVisible, setDraftBannerVisible] = useState(false);
  const [formReady, setFormReady] = useState(false);
  const formReadyBaselineRef = useRef(false);

  const perms = role ? ROLE_PERMISSION_MATRIX[role] : null;
  const view = result?.view ?? (exportMode === "app" ? "household" : "individual");
  const displayName = result ? displayNameFromResult(result, locale) : activeSubject ?? "";

  const dashboardGroups = useMemo(() => {
    if (!perms) return [];
    return buildReportDashboardGroups(view, locale, perms);
  }, [view, locale, perms]);

  const highlightTabId = useMemo((): TabId | undefined => {
    const snapshot = getSnapshot();
    const tab =
      snapshot?.activeTab ??
      (subjectKey
        ? readPersistedExecutive360View(subjectKey)?.activeTab
        : undefined);
    if (tab) return tab;
    return undefined;
  }, [getSnapshot, subjectKey]);

  const highlightSectionId = useMemo((): ReportSectionId | undefined => {
    if (!highlightTabId) return undefined;
    return dashboardTabToHighlightSection(highlightTabId, view);
  }, [highlightTabId, view]);

  useEffect(() => {
    if (!role || !activeSubject || (mode !== "eid" && mode !== "app")) {
      setResult(null);
      return;
    }

    const params = new URLSearchParams({ mode, role });
    if (mode === "eid" && eid) params.set("eid", eid);
    if (mode === "app" && app) params.set("app", app);

    let cancelled = false;
    setLoading(true);
    fetch(`/api/360/search?${params.toString()}`)
      .then(async (res) => {
        if (!res.ok) {
          if (!cancelled) setResult(null);
          return;
        }
        const json = (await res.json()) as Search360Result;
        if (!cancelled) setResult(json);
      })
      .catch(() => {
        if (!cancelled) setResult(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [queryKey, mode, eid, app, role, activeSubject]);

  const resetForm = useCallback(() => {
    if (!perms || !activeSubject || !result) return;

    const draft = subjectKey ? readReportDraft(subjectKey) : null;
    if (draft) {
      const groups = buildReportDashboardGroups(view, locale, perms);
      setReportTitle(draft.reportTitle);
      setSubmittedTo(draft.submittedTo);
      setAttention(draft.attention);
      setSubjectLine(draft.subject);
      setExecutiveSummary(draft.executiveSummary ?? "");
      setSelectedIds(
        normalizeSelectedIdsToGroups(
          new Set(draft.selectedSectionIds),
          groups,
        ),
      );
      setComments(draft.comments);
      setDraftBannerVisible(true);
      setFormReady(true);
      return;
    }

    setDraftBannerVisible(false);
    const defaultTitle =
      locale === "ar"
        ? `تقرير تنفيذي — ${displayName}`
        : `Executive report — ${displayName}`;
    setReportTitle(defaultTitle);
    setSubmittedTo("");
    setAttention("");
    setSubjectLine(displayName);
    setExecutiveSummary("");
    setSelectedIds(
      new Set(defaultSelectedSectionIdsForView(view, locale, perms)),
    );
    setComments({});
    setFormReady(true);
  }, [perms, activeSubject, result, subjectKey, locale, displayName, view]);

  useEffect(() => {
    if (result && perms && activeSubject) {
      setValidation(null);
      setFormReady(false);
      formReadyBaselineRef.current = false;
      resetForm();
    }
  }, [result, perms, activeSubject, resetForm]);

  const toggleGroup = useCallback(
    (sectionIds: ReportSectionId[], next: boolean) => {
      setSelectedIds((prev) => applyGroupIncluded(prev, sectionIds, next));
    },
    [],
  );

  const setGroupComment = useCallback(
    (sectionIds: ReportSectionId[], value: string) => {
      setComments((prev) => applyGroupComment(prev, sectionIds, value));
    },
    [],
  );

  const setAllSectionsIncluded = useCallback(
    (included: boolean) => {
      if (!included) {
        setSelectedIds(new Set());
        return;
      }
      const ids = new Set<ReportSectionId>(["executiveKpis"]);
      for (const group of dashboardGroups) {
        for (const id of group.sectionIds) ids.add(id);
      }
      setSelectedIds(ids);
    },
    [dashboardGroups],
  );

  const coverValid =
    Boolean(reportTitle.trim()) &&
    Boolean(submittedTo.trim()) &&
    Boolean(attention.trim()) &&
    Boolean(subjectLine.trim());

  const draftSnapshot = useMemo(
    () => ({
      reportTitle,
      submittedTo,
      attention,
      subject: subjectLine,
      executiveSummary,
      selectedSectionIds: [...selectedIds],
      comments,
    }),
    [
      reportTitle,
      submittedTo,
      attention,
      subjectLine,
      executiveSummary,
      selectedIds,
      comments,
    ],
  );

  const {
    autoDraftAck,
    flushAutoDraft,
    writeDraftManualBaseline,
  } = useReportAutoDraft({
    enabled: formReady && Boolean(subjectKey) && Boolean(role),
    subjectKey,
    snapshot: draftSnapshot,
  });

  useEffect(() => {
    if (!formReady || !subjectKey) {
      formReadyBaselineRef.current = false;
      return;
    }
    if (formReadyBaselineRef.current) return;
    formReadyBaselineRef.current = true;
    writeDraftManualBaseline();
  }, [formReady, subjectKey, writeDraftManualBaseline]);

  const persistDraft = useCallback(() => {
    if (!role || !subjectKey) return;
    const ok = writeReportDraft(subjectKey, {
      reportTitle,
      submittedTo,
      attention,
      subject: subjectLine,
      executiveSummary,
      selectedSectionIds: [...selectedIds],
      comments,
    });
    if (!ok) {
      setValidation(t("draftSaveFailed"));
      return;
    }
    setValidation(null);
    writeDraftManualBaseline();
    pushAudit({
      action: "export",
      actorRole: role,
      detail: `Draft saved for ${activeSubject}`,
      searchedIdentifier: activeSubject ?? undefined,
      exportTriggered: false,
      sectionsAccessed: ["report-draft"],
    });
    setDraftBannerVisible(true);
  }, [
    t,
    role,
    subjectKey,
    reportTitle,
    submittedTo,
    attention,
    subjectLine,
    executiveSummary,
    selectedIds,
    comments,
    pushAudit,
    activeSubject,
    writeDraftManualBaseline,
  ]);

  const exportReport = useCallback(async () => {
    if (!role || !activeSubject || !perms) return;
    if (!coverValid) {
      setValidation(t("validationCover"));
      return;
    }
    if (selectedIds.size === 0) {
      setValidation(t("validationSections"));
      return;
    }
    setValidation(null);
    setExporting(true);
    try {
      const res = await fetch("/api/360/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          format: "pdf",
          subject: activeSubject,
          mode: exportMode,
          role,
          locale,
          cover: {
            reportTitle: reportTitle.trim(),
            submittedTo: submittedTo.trim(),
            attention: attention.trim(),
            subject: subjectLine.trim(),
            executiveSummary: executiveSummary.trim(),
          },
          sectionIds: [...selectedIds],
          comments,
        }),
      });
      if (!res.ok) {
        setValidation(t("exportFailed"));
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = executive360AttachmentFilename("pdf", locale);
      anchor.click();
      URL.revokeObjectURL(url);
      const issuedAt = new Date().toISOString();
      const cover = {
        reportTitle: reportTitle.trim(),
        submittedTo: submittedTo.trim(),
        attention: attention.trim(),
        subject: subjectLine.trim(),
        executiveSummary: executiveSummary.trim(),
      };
      const existing = listExportHistory();
      const historyRecord = {
        id: generateReportNumber(issuedAt, existing),
        issuedAt,
        reportTitle: cover.reportTitle,
        submittedTo: cover.submittedTo,
        reference: activeSubject,
        mode: exportMode as "eid" | "app",
        locale,
        userDisplayName: tPortal("demoUserName"),
        exportPayload: {
          subject: activeSubject,
          role,
          cover,
          sectionIds: [...selectedIds],
          comments,
        },
      };
      appendExportHistory(historyRecord);
      pushAudit({
        action: "export",
        actorRole: role,
        detail: `Report ${historyRecord.id} exported for ${activeSubject}`,
        searchedIdentifier: activeSubject,
        exportTriggered: true,
        sectionsAccessed: [...selectedIds],
      });
      onExportSuccess?.();
    } catch {
      setValidation(t("exportFailed"));
    } finally {
      setExporting(false);
    }
  }, [
    role,
    activeSubject,
    perms,
    coverValid,
    selectedIds,
    t,
    exportMode,
    locale,
    reportTitle,
    submittedTo,
    attention,
    subjectLine,
    executiveSummary,
    comments,
    pushAudit,
    onExportSuccess,
    tPortal,
  ]);

  return {
    activeSubject,
    result,
    loading,
    formReady,
    perms,
    reportTitle,
    setReportTitle,
    submittedTo,
    setSubmittedTo,
    attention,
    setAttention,
    subjectLine,
    setSubjectLine,
    executiveSummary,
    setExecutiveSummary,
    selectedIds,
    comments,
    setComments,
    validation,
    exporting,
    draftBannerVisible,
    dismissDraftBanner: () => setDraftBannerVisible(false),
    autoDraftAck,
    flushAutoDraft,
    dashboardGroups,
    highlightTabId:
      highlightTabId ??
      highlightTabIdFromSection(highlightSectionId),
    toggleGroup,
    setGroupComment,
    setAllSectionsIncluded,
    persistDraft,
    exportReport,
  };
}