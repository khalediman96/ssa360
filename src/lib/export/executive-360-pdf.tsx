import { renderToBuffer } from "@react-pdf/renderer";
import type { ReportExportOptions } from "@/lib/export/executive-360-pdf-types";
import type { ManagementRole, UrlSearchMode } from "@/types/360.types";
import { Executive360PdfDocument } from "@/lib/export/Executive360PdfDocument";
import { resolveExportReport } from "@/lib/export/executive-360-pdf-content";
import { registerPdfFonts } from "@/lib/export/pdf-fonts";

export async function buildExecutive360Pdf(options: {
  subject: string;
  generatedAt: string;
  role: string;
  mode: UrlSearchMode;
  locale: string;
  report?: ReportExportOptions;
}): Promise<Uint8Array> {
  registerPdfFonts();

  const model = await resolveExportReport(
    options.subject,
    options.mode,
    options.role as ManagementRole,
    options.locale,
    options.generatedAt,
    options.report,
  );

  if (!model) {
    throw new Error("Export subject not found");
  }

  const buffer = await renderToBuffer(
    <Executive360PdfDocument model={model} />,
  );
  return new Uint8Array(buffer);
}