/** Body expand/collapse key for the executive summary (orbit) card. */
export const CREATE_REPORT_EXECUTIVE_SUMMARY_KEY = "orbit-summary";

export function createReportNavIdForBodyKey(key: string): string {
  return key;
}

export function createReportBodyKeyFromNavId(navId: string): string | null {
  if (navId === "cover") return null;
  return navId;
}

export function createReportSectionElementId(bodyKey: string): string {
  return bodyKey === CREATE_REPORT_EXECUTIVE_SUMMARY_KEY
    ? "create-report-section-orbit-summary"
    : `create-report-section-${bodyKey}`;
}