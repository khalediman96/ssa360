import { DEMO_EXPORT_HISTORY_SEED } from "@/data/export-history.demo";
import type { ReportCoverFields } from "@/lib/export/executive-360-pdf-types";
import type { ReportSectionId } from "@/lib/export/executive-report-sections";
import { parseTimelineDate, startOfDay } from "@/lib/utils/timeline-date";
import type { ManagementRole, UrlSearchMode } from "@/types/360.types";

const STORAGE_KEY = "ssa360.exportHistory.v1";

export type ExportHistoryRecord = {
  id: string;
  issuedAt: string;
  reportTitle: string;
  submittedTo: string;
  reference: string;
  mode: UrlSearchMode;
  locale: string;
  userDisplayName: string;
  exportPayload: {
    subject: string;
    role: ManagementRole;
    cover: ReportCoverFields;
    sectionIds: ReportSectionId[];
    comments?: Partial<Record<ReportSectionId, string>>;
  };
};

function monthKeyFromIso(iso: string): string {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  return `${y}${m}`;
}

export function generateReportNumber(
  issuedAt: string,
  existing: ExportHistoryRecord[],
): string {
  const prefix = `R360-${monthKeyFromIso(issuedAt)}-`;
  const sameMonth = existing.filter((r) => r.id.startsWith(prefix));
  let max = 0;
  for (const r of sameMonth) {
    const tail = r.id.slice(prefix.length);
    const n = Number.parseInt(tail, 10);
    if (Number.isFinite(n) && n > max) max = n;
  }
  const next = (max + 1).toString().padStart(5, "0");
  return `${prefix}${next}`;
}

function readRaw(): ExportHistoryRecord[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ExportHistoryRecord[];
  } catch {
    return null;
  }
}

function writeRaw(records: ExportHistoryRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    /* ignore */
  }
}

export function ensureExportHistoryLoaded(): ExportHistoryRecord[] {
  const existing = readRaw();
  if (existing?.length) return existing;
  const seeded = [...DEMO_EXPORT_HISTORY_SEED];
  writeRaw(seeded);
  return seeded;
}

export function listExportHistory(): ExportHistoryRecord[] {
  const list = readRaw();
  if (list?.length) return list;
  return ensureExportHistoryLoaded();
}

export function appendExportHistory(record: ExportHistoryRecord): void {
  const current = listExportHistory();
  writeRaw([record, ...current]);
}

export function filterExportHistoryByDateRange(
  records: ExportHistoryRecord[],
  fromDate: string,
  toDate: string,
): ExportHistoryRecord[] {
  const fromRaw = fromDate.trim();
  const toRaw = toDate.trim();
  if (!fromRaw && !toRaw) return records;

  let fromMs: number | null = null;
  let toMs: number | null = null;
  if (fromRaw) {
    const from = parseTimelineDate(fromRaw);
    if (!from) return [];
    fromMs = startOfDay(from).getTime();
  }
  if (toRaw) {
    const to = parseTimelineDate(toRaw);
    if (!to) return [];
    toMs = startOfDay(to).getTime();
  }

  return records.filter((r) => {
    const day = startOfDay(new Date(r.issuedAt)).getTime();
    if (fromMs != null && day < fromMs) return false;
    if (toMs != null && day > toMs) return false;
    return true;
  });
}

export function formatExportIssuedAt(iso: string, locale: string): string {
  const d = new Date(iso);
  const date = new Intl.DateTimeFormat(locale === "ar" ? "ar-AE" : "en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
  const time = new Intl.DateTimeFormat(locale === "ar" ? "ar-AE" : "en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
  return `${time} ${date}`;
}

async function fetchExportHistoryPdf(
  record: ExportHistoryRecord,
): Promise<Blob | null> {
  const body = {
    format: "pdf" as const,
    subject: record.exportPayload.subject,
    mode: record.mode,
    role: record.exportPayload.role,
    locale: record.locale,
    cover: record.exportPayload.cover,
    sectionIds: record.exportPayload.sectionIds,
    comments: record.exportPayload.comments,
  };
  const res = await fetch("/api/360/export", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) return null;
  return res.blob();
}

export async function openExportHistoryRecordInNewTab(
  record: ExportHistoryRecord,
): Promise<boolean> {
  const blob = await fetchExportHistoryPdf(record);
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const opened = window.open(url, "_blank", "noopener,noreferrer");
  if (!opened) {
    URL.revokeObjectURL(url);
    return false;
  }
  window.setTimeout(() => URL.revokeObjectURL(url), 120_000);
  return true;
}

export async function downloadExportHistoryRecord(
  record: ExportHistoryRecord,
): Promise<boolean> {
  const { executive360AttachmentFilename } = await import(
    "@/lib/export/executive-360-export-filename"
  );
  const blob = await fetchExportHistoryPdf(record);
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = executive360AttachmentFilename("pdf", record.locale);
  anchor.click();
  URL.revokeObjectURL(url);
  return true;
}