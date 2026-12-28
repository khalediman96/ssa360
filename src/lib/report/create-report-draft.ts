import type { ReportSectionId } from "@/lib/export/executive-report-sections";
import type { ReportCoverFields } from "@/lib/export/executive-360-pdf-types";

const PREFIX = "ssa360-report-draft:";

export type StoredReportDraft = ReportCoverFields & {
  selectedSectionIds: ReportSectionId[];
  comments: Partial<Record<ReportSectionId, string>>;
  savedAt: string;
};

export function reportDraftStorageKey(subjectKey: string): string {
  return `${PREFIX}${subjectKey}`;
}

export function readReportDraft(subjectKey: string): StoredReportDraft | null {
  if (typeof window === "undefined" || !subjectKey) return null;
  try {
    const raw = sessionStorage.getItem(reportDraftStorageKey(subjectKey));
    if (!raw) return null;
    return JSON.parse(raw) as StoredReportDraft;
  } catch {
    return null;
  }
}

export function writeReportDraft(
  subjectKey: string,
  draft: Omit<StoredReportDraft, "savedAt">,
): boolean {
  if (typeof window === "undefined" || !subjectKey) return false;
  try {
    const payload: StoredReportDraft = {
      ...draft,
      savedAt: new Date().toISOString(),
    };
    sessionStorage.setItem(
      reportDraftStorageKey(subjectKey),
      JSON.stringify(payload),
    );
    return true;
  } catch {
    return false;
  }
}