import { NextRequest, NextResponse } from "next/server";
import { appendAuditEntry } from "@/lib/audit/audit-store";
import { buildExecutive360Pdf } from "@/lib/export/executive-360-pdf";
import { executive360AttachmentFilename } from "@/lib/export/executive-360-export-filename";
import type { PdfExportTheme } from "@/lib/export/executive-360-pdf-theme";
import type { ReportCoverFields, ReportExportOptions } from "@/lib/export/executive-360-pdf-types";
import {
  isReportSectionId,
  type ReportSectionId,
} from "@/lib/export/executive-report-sections";

import { ROLE_PERMISSION_MATRIX } from "@/lib/auth/rbac";
import type { ManagementRole, UrlSearchMode } from "@/types/360.types";

function parseRole(value: string | null): ManagementRole {
  const roles = Object.keys(ROLE_PERMISSION_MATRIX) as ManagementRole[];
  if (value && roles.includes(value as ManagementRole)) {
    return value as ManagementRole;
  }
  return "EXECUTIVE_DIRECTOR";
}

function parseTheme(value: string | null): PdfExportTheme {
  return value === "dark" ? "dark" : "light";
}

function parseMode(value: string | null): UrlSearchMode {
  return value === "app" ? "app" : "eid";
}

function parseLocale(value: string | null): string {
  return value === "ar" ? "ar" : "en";
}

function trimCover(value: unknown): ReportCoverFields | undefined {
  if (!value || typeof value !== "object") return undefined;
  const o = value as Record<string, unknown>;
  const reportTitle = typeof o.reportTitle === "string" ? o.reportTitle.trim() : "";
  const submittedTo = typeof o.submittedTo === "string" ? o.submittedTo.trim() : "";
  const attention = typeof o.attention === "string" ? o.attention.trim() : "";
  const subject = typeof o.subject === "string" ? o.subject.trim() : "";
  const executiveSummary =
    typeof o.executiveSummary === "string" ? o.executiveSummary.trim() : "";
  if (!reportTitle || !submittedTo || !attention || !subject) return undefined;
  return { reportTitle, submittedTo, attention, subject, executiveSummary };
}

function parseSectionIds(value: unknown): ReportSectionId[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const ids = value.filter((v): v is ReportSectionId => typeof v === "string" && isReportSectionId(v));
  return ids.length ? ids : undefined;
}

function parseComments(value: unknown): ReportExportOptions["comments"] {
  if (!value || typeof value !== "object") return undefined;
  const out: Partial<Record<ReportSectionId, string>> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (isReportSectionId(k) && typeof v === "string" && v.trim()) {
      out[k] = v.trim();
    }
  }
  return Object.keys(out).length ? out : undefined;
}

async function exportPdf(
  subject: string,
  role: ManagementRole,
  mode: UrlSearchMode,
  locale: string,
  generatedAt: string,
  report?: ReportExportOptions,
) {
  const bytes = await buildExecutive360Pdf({
    subject,
    generatedAt,
    role,
    mode,
    locale,
    report,
  });
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${executive360AttachmentFilename("pdf", locale)}"`,
    },
  });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const record = body as Record<string, unknown>;
  const format = record.format === "pdf" ? "pdf" : "pdf";
  const subject =
    typeof record.subject === "string" ? record.subject.trim() : "";
  const role = parseRole(
    typeof record.role === "string" ? record.role : null,
  );
  const mode = parseMode(typeof record.mode === "string" ? record.mode : null);
  const locale = parseLocale(
    typeof record.locale === "string" ? record.locale : null,
  );

  if (!subject) {
    return NextResponse.json({ error: "Subject required" }, { status: 400 });
  }

  if (!ROLE_PERMISSION_MATRIX[role].canExportData) {
    return NextResponse.json({ error: "Export not permitted" }, { status: 403 });
  }

  const cover = trimCover(record.cover);
  const sectionIds = parseSectionIds(record.sectionIds);
  const comments = parseComments(record.comments);

  if (!cover) {
    return NextResponse.json(
      { error: "Cover fields required" },
      { status: 400 },
    );
  }
  if (!sectionIds?.length) {
    return NextResponse.json(
      { error: "At least one section required" },
      { status: 400 },
    );
  }

  const generatedAt = new Date().toISOString();
  appendAuditEntry({
    action: "export",
    actorRole: role,
    detail: `Export ${format} for ${subject} (${sectionIds.length} sections)`,
  });

  if (format === "pdf") {
    return exportPdf(subject, role, mode, locale, generatedAt, {
      cover,
      sectionIds,
      comments,
    });
  }

  return NextResponse.json({ error: "Unsupported format" }, { status: 400 });
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const format = searchParams.get("format") ?? "json";
  const subject = searchParams.get("subject") ?? "Executive 360 summary";
  const role = parseRole(searchParams.get("role"));
  const theme = parseTheme(searchParams.get("theme"));
  const mode = parseMode(searchParams.get("mode"));
  const locale = parseLocale(searchParams.get("locale"));

  if (!ROLE_PERMISSION_MATRIX[role].canExportData) {
    return NextResponse.json({ error: "Export not permitted" }, { status: 403 });
  }

  appendAuditEntry({
    action: "export",
    actorRole: role,
    detail: `Export ${format} for ${subject}`,
  });

  const payload = {
    generatedAt: new Date().toISOString(),
    subject,
    format,
    role,
    theme,
  };

  if (format === "csv") {
    const csv = `subject,generatedAt\n"${subject}",${payload.generatedAt}`;
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${executive360AttachmentFilename("csv", locale)}"`,
      },
    });
  }

  if (format === "pdf") {
    return exportPdf(
      subject,
      role,
      mode,
      locale,
      payload.generatedAt,
    );
  }

  return NextResponse.json(payload, {
    headers: {
      "Content-Disposition": `attachment; filename="${executive360AttachmentFilename("json", locale)}"`,
    },
  });
}