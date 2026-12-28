"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { BreadcrumbSeparator } from "@/components/dashboard-360/BreadcrumbSeparator";
import "@/styles/ssa-breadcrumbs.css";

export function CreateReportBreadcrumbs() {
  const tDashboard = useTranslations("dashboard");
  const tReport = useTranslations("report");
  const searchParams = useSearchParams();

  const mode = searchParams.get("mode");
  const eid = searchParams.get("eid");
  const app = searchParams.get("app");

  const hasIndividual = mode === "eid" && !!eid;
  const hasHousehold = mode === "app" && !!app;
  const hasSubject = hasIndividual || hasHousehold;

  const viewHref = useMemo(() => {
    if (!mode) return "/executive-360";
    const params = new URLSearchParams({ mode });
    if (mode === "eid" && eid) params.set("eid", eid);
    if (mode === "app" && app) params.set("app", app);
    const qs = params.toString();
    return qs ? `/executive-360?${qs}` : "/executive-360";
  }, [mode, eid, app]);

  const subjectLabel = hasHousehold
    ? tDashboard("breadcrumbHousehold")
    : hasIndividual
      ? tDashboard("breadcrumbIndividual")
      : null;

  return (
    <nav className="ssa-crumbs" aria-label={tDashboard("breadcrumbAria")}>
      <Link href="/executive-360" className="ssa-crumbs__link">
        {tDashboard("breadcrumb360")}
      </Link>
      {hasSubject && subjectLabel ? (
        <>
          <BreadcrumbSeparator />
          <Link href={viewHref} className="ssa-crumbs__link">
            {subjectLabel}
          </Link>
        </>
      ) : null}
      <BreadcrumbSeparator />
      <span className="ssa-crumbs__current" aria-current="page">
        {tReport("breadcrumbCreateReport")}
      </span>
    </nav>
  );
}