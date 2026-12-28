import type { ReportSectionId } from "@/lib/export/executive-report-sections";

export type ReportCoverFields = {
  reportTitle: string;
  submittedTo: string;
  attention: string;
  subject: string;
  executiveSummary: string;
};

export type PdfSummaryRow = { label: string; value: string };

export type PdfTableBlock = {
  kind: "table";
  columns: string[];
  rows: string[][];
};

export type PdfKvBlock = {
  kind: "kv";
  rows: PdfSummaryRow[];
};

export type PdfTimelineEntry = {
  when: string;
  category: string;
  title: string;
  summary?: string;
  statusLine?: string;
  financialLine?: string;
  metaLine: string;
};

export type PdfTimelineBlock = {
  kind: "timeline";
  entries: PdfTimelineEntry[];
  /** Shown above the list (e.g. event count). */
  intro?: string;
};

export type PdfPaymentChartPoint = {
  label: string;
  net: number;
  statusKind: "paid" | "hold" | "scheduled";
};

export type PdfChartBlock =
  | {
      kind: "chart";
      variant: "supportLine";
      title: string;
      caption: string;
      income: number;
      benefit: number;
      supportLine: number;
      labels: { income: string; benefit: string; supportLine: string };
    }
  | {
      kind: "chart";
      variant: "wealthCompare";
      title: string;
      caption: string;
      wealth: number;
      limit: number;
      labels: { assessed: string; limit: string };
    }
  | {
      kind: "chart";
      variant: "paymentTrend";
      title: string;
      caption: string;
      points: PdfPaymentChartPoint[];
      labels: { paid: string; hold: string; scheduled: string };
    };

export type PdfBlock =
  | PdfTableBlock
  | PdfKvBlock
  | PdfTimelineBlock
  | PdfChartBlock;

export type PdfSection = {
  id?: ReportSectionId;
  title: string;
  blocks: PdfBlock[];
  executiveComment?: string;
};

export type Executive360PdfModel = {
  locale: string;
  direction: "ltr" | "rtl";
  title: string;
  subject: string;
  generatedAt: string;
  role: string;
  lastDataRefresh?: string;
  view: "household" | "individual";
  logoSrc: string;
  bodyFont: string;
  sections: PdfSection[];
  cover?: ReportCoverFields;
};

export type ReportExportOptions = {
  sectionIds?: ReportSectionId[];
  comments?: Partial<Record<ReportSectionId, string>>;
  cover?: ReportCoverFields;
};