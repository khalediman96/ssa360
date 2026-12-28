"use client";

import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { SearchCommandBar } from "@/components/search/SearchCommandBar";
import { Executive360Dashboard } from "@/components/dashboard-360/Executive360Dashboard";
import { Executive360Breadcrumbs } from "@/components/dashboard-360/Executive360Breadcrumbs";
import { Executive360SearchRestore } from "@/components/dashboard-360/Executive360SearchRestore";
import { RequireDemoRole } from "@/components/role-gateway/RequireDemoRole";
import { ScrollToTopButton } from "@/components/layout/ScrollToTopButton";
import "@/styles/executive-360.css";

export function Executive360PageClient() {
  const t = useTranslations("dashboard");

  return (
    <RequireDemoRole>
    <Suspense fallback={null}>
      <Executive360SearchRestore />
    </Suspense>
    <div className="space-y-8">
      <header className="space-y-1">
        <Suspense fallback={null}>
          <Executive360Breadcrumbs />
        </Suspense>
        <h1 className="text-2xl font-bold text-[var(--ssa-earth)]">
          {t("title")}
        </h1>
      </header>
      <Suspense fallback={<div className="skeleton-bar h-32 w-full rounded-xl" />}>
        <SearchCommandBar />
      </Suspense>
      <Suspense fallback={null}>
        <Executive360Dashboard />
      </Suspense>
      <ScrollToTopButton />
    </div>
    </RequireDemoRole>
  );
}