"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import "@/styles/ssa-breadcrumbs.css";
import { BreadcrumbSeparator } from "@/components/dashboard-360/BreadcrumbSeparator";

export function Executive360Breadcrumbs() {
  const t = useTranslations("dashboard");
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode");
  const eid = searchParams.get("eid");
  const app = searchParams.get("app");

  const hasIndividual = mode === "eid" && !!eid;
  const hasHousehold = mode === "app" && !!app;
  const hasSubject = hasIndividual || hasHousehold;

  const leafLabel = hasHousehold
    ? t("breadcrumbHousehold")
    : hasIndividual
      ? t("breadcrumbIndividual")
      : null;

  return (
    <nav className="ssa-crumbs" aria-label={t("breadcrumbAria")}>
      {hasSubject ? (
        <>
          <Link href="/executive-360" className="ssa-crumbs__link">
            {t("breadcrumb360")}
          </Link>
          <BreadcrumbSeparator />
          <span className="ssa-crumbs__current" aria-current="page">
            {leafLabel}
          </span>
        </>
      ) : (
        <span className="ssa-crumbs__current" aria-current="page">
          {t("breadcrumb360")}
        </span>
      )}
    </nav>
  );
}