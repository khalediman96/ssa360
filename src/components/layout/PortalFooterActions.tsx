"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useDemoSession } from "@/providers/DemoSessionProvider";
import { ROLE_PERMISSION_MATRIX } from "@/lib/auth/rbac";
import { useCreateReport } from "@/providers/CreateReportProvider";

function isCreateReportPath(pathname: string): boolean {
  return (
    pathname === "/create-report" || pathname.endsWith("/create-report")
  );
}

/** Executive portal sticky action bar (360° or create-report page). */
export function PortalFooterActions() {
  const t = useTranslations("portal");
  const tReport = useTranslations("report");
  const tSearch = useTranslations("search");
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { role } = useDemoSession();
  const { openExportHistory, pageFooter } = useCreateReport();

  if (!role) return null;

  const canExport = ROLE_PERMISSION_MATRIX[role].canExportData;
  if (!canExport) return null;

  if (isCreateReportPath(pathname) && pageFooter) {
    return (
      <div className="ssa-footer-action__actions">
        <Link
          href={pageFooter.backHref}
          className="ssa-btn ssa-btn--outline"
        >
          {tReport("backToDashboard")}
        </Link>
        <button
          type="button"
          className="ssa-btn ssa-btn--tertiary"
          disabled={pageFooter.exporting}
          onClick={pageFooter.onSaveDraft}
        >
          {tReport("saveAsDraft")}
        </button>
        <button
          type="button"
          className="ssa-btn ssa-btn--primary"
          disabled={pageFooter.exporting}
          onClick={() => pageFooter.onExport()}
        >
          {pageFooter.exporting ? tReport("exporting") : tReport("exportReport")}
        </button>
      </div>
    );
  }

  if (isCreateReportPath(pathname)) {
    return null;
  }

  const mode = searchParams.get("mode");
  const eid = searchParams.get("eid");
  const app = searchParams.get("app");
  const activeSubject =
    mode === "eid" && eid
      ? eid
      : mode === "app" && app
        ? app
        : null;

  const onCreateReport = () => {
    if (!activeSubject || !mode) return;
    const params = new URLSearchParams({ mode });
    if (mode === "eid" && eid) params.set("eid", eid);
    if (mode === "app" && app) params.set("app", app);
    router.push(`/create-report?${params.toString()}`);
  };

  return (
    <div className="ssa-footer-action__actions">
      <button
        type="button"
        className="ssa-btn ssa-btn--outline"
        onClick={openExportHistory}
      >
        {t("exportedReports")}
      </button>
      <button
        type="button"
        className="ssa-btn ssa-btn--primary"
        onClick={onCreateReport}
        disabled={!activeSubject}
        title={!activeSubject ? tSearch("errExportNeedsSearch") : undefined}
      >
        {t("createReport")}
      </button>
    </div>
  );
}