"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import {
  formatEmiratesIdInput,
  formatSspAppInput,
  urlModeToSearchMode,
  isUnauthorizedPartialEid,
  validateSearchQuery,
} from "@/lib/validation/search-schema";
import { useDemoSession } from "@/providers/DemoSessionProvider";
import { useTheme } from "@/providers/ThemeProvider";
import { ROLE_PERMISSION_MATRIX } from "@/lib/auth/rbac";
import type { UrlSearchMode } from "@/types/360.types";
import {
  clearPersistedExecutive360Search,
  writePersistedExecutive360Search,
} from "@/lib/360/executive-360-search-persist";
import { Button } from "@/components/ui/Button";
import { SearchModeToggle } from "@/components/search/SearchModeToggle";

export function SearchCommandBar() {
  const t = useTranslations("search");
  const locale = useLocale();
  const { resolved: theme } = useTheme();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { role, pushAudit } = useDemoSession();

  const initialMode = (searchParams.get("mode") as UrlSearchMode) ?? "eid";
  const [mode, setMode] = useState<UrlSearchMode>(
    initialMode === "app" ? "app" : "eid",
  );
  const [value, setValue] = useState(() => {
    if (initialMode === "app") return searchParams.get("app") ?? "";
    return searchParams.get("eid") ?? "";
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const urlMode = searchParams.get("mode");
    const nextMode: UrlSearchMode = urlMode === "app" ? "app" : "eid";
    setMode(nextMode);
    setValue(
      nextMode === "app"
        ? (searchParams.get("app") ?? "")
        : (searchParams.get("eid") ?? ""),
    );
  }, [searchParams]);

  const activeSubject = useMemo(() => {
    const eid = searchParams.get("eid");
    const app = searchParams.get("app");
    return eid ?? app ?? null;
  }, [searchParams]);

  const canExport = role ? ROLE_PERMISSION_MATRIX[role].canExportData : false;

  const runSearch = (nextMode: UrlSearchMode, nextValue: string) => {
    if (!role) return;
    setError(null);
    const searchMode = urlModeToSearchMode(nextMode);
    const perms = ROLE_PERMISSION_MATRIX[role];
    if (
      nextMode === "eid" &&
      isUnauthorizedPartialEid(nextValue, perms.canPartialEidSearch)
    ) {
      setError(t("errPartialEidBlocked"));
      return;
    }
    const result = validateSearchQuery(searchMode, nextValue);
    if (!result.success) {
      setError(nextMode === "eid" ? t("errEidFormat") : t("errAppFormat"));
      return;
    }
    const normalized = result.data;
    pushAudit({
      action: "search",
      actorRole: role,
      detail: `${searchMode}: ${normalized}`,
      searchType: nextMode === "eid" ? "EID" : "APP_NUMBER",
      searchedIdentifier: normalized,
      sectionsAccessed: ["search"],
    });
    if (nextMode === "eid") {
      writePersistedExecutive360Search({ mode: "eid", eid: normalized });
      router.replace(
        `/executive-360?mode=eid&eid=${encodeURIComponent(normalized)}`,
      );
    } else {
      writePersistedExecutive360Search({ mode: "app", app: normalized });
      router.replace(
        `/executive-360?mode=app&app=${encodeURIComponent(normalized)}`,
      );
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    runSearch(mode, value);
  };

  const switchMode = (next: UrlSearchMode) => {
    setMode(next);
    setError(null);
    setValue("");
  };

  const onExportPdf = () => {
    if (!role) return;
    if (!activeSubject) {
      setError(t("errExportNeedsSearch"));
      return;
    }
    setError(null);
    pushAudit({
      action: "export",
      actorRole: role,
      detail: `PDF export for ${activeSubject}`,
      searchedIdentifier: activeSubject,
      exportTriggered: true,
      sectionsAccessed: ["export"],
    });
    const mode = searchParams.get("mode") === "app" ? "app" : "eid";
    window.open(
      `/api/360/export?format=pdf&subject=${encodeURIComponent(activeSubject)}&role=${role}&theme=${theme}&mode=${mode}&locale=${locale}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  if (!role) {
    return null;
  }

  return (
    <section className="ssa-search-panel ssa-surface-card">
      <form onSubmit={onSubmit} className="ssa-search-panel__form">
        <SearchModeToggle
          mode={mode}
          onChange={switchMode}
          eidLabel={t("toggleEid")}
          appLabel={t("toggleApp")}
          ariaLabel={t("toggleGroup")}
        />
        <input
          className="ssa-search-input ssa-search-panel__field min-h-[44px] min-w-0 rounded-lg border border-[var(--input-border)] px-3 py-2.5 text-sm tabular-nums placeholder:text-[var(--input-placeholder)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ssa-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)] dark:focus-visible:ring-offset-[var(--bg-canvas)]"
          value={value}
          onChange={(e) => {
            setValue(
              mode === "eid"
                ? formatEmiratesIdInput(e.target.value)
                : formatSspAppInput(e.target.value),
            );
          }}
          placeholder={
            mode === "eid" ? t("placeholderEid") : t("placeholderApp")
          }
          aria-invalid={!!error}
        />
        <div className="ssa-search-panel__actions">
          <Button
            type="submit"
            variant="primary"
            className="ssa-search-panel__btn ssa-search-panel__btn--open !rounded-full"
          >
            {t("searchBtn")}
          </Button>
          <Button
            type="button"
            variant="link"
            className="ssa-search-panel__clear"
            onClick={() => {
              setValue("");
              setError(null);
              clearPersistedExecutive360Search();
              router.replace("/executive-360");
            }}
          >
            {t("clearBtn")}
          </Button>
          {canExport ? (
            <Button
              type="button"
              variant="outline"
              className="ssa-search-panel__btn ssa-search-panel__btn--export !rounded-full"
              disabled={!activeSubject}
              onClick={onExportPdf}
            >
              {t("exportPdfBtn")}
            </Button>
          ) : null}
        </div>
      </form>
      {error ? (
        <p className="ssa-search-panel__error">{error}</p>
      ) : null}
    </section>
  );
}