"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import type { Search360Result } from "@/types/360.types";
import { useDemoSession } from "@/providers/DemoSessionProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { Executive360ResultView } from "./Executive360ResultView";
import { Executive360SearchSkeleton } from "./Executive360SearchSkeleton";

/** Keeps skeleton visible briefly so search feels substantive (demo). */
const SEARCH_MIN_DISPLAY_MS = 480;

export function Executive360Dashboard() {
  const t = useTranslations("dashboard");
  const tSearch = useTranslations("search");
  const searchParams = useSearchParams();
  const { role } = useDemoSession();
  const [result, setResult] = useState<Search360Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [loadedQueryKey, setLoadedQueryKey] = useState<string | null>(null);

  const mode = searchParams.get("mode");
  const eid = searchParams.get("eid");
  const app = searchParams.get("app");
  const queryKey = `${mode}|${eid}|${app}|${role}`;

  useEffect(() => {
    if (!role) {
      return;
    }
    if (mode !== "eid" && mode !== "app") {
      setResult(null);
      setNotFound(false);
      return;
    }

    if ((mode === "eid" && !eid) || (mode === "app" && !app)) {
      setResult(null);
      return;
    }

    const params = new URLSearchParams({ mode, role });
    if (mode === "eid" && eid) params.set("eid", eid);
    if (mode === "app" && app) params.set("app", app);

    let cancelled = false;
    let settleTimer: number | undefined;
    setLoading(true);
    setNotFound(false);
    const startedAt = Date.now();

    fetch(`/api/360/search?${params.toString()}`)
      .then(async (res) => {
        if (res.status === 404) {
          if (!cancelled) {
            setNotFound(true);
            setResult(null);
            setLoadedQueryKey(queryKey);
          }
          return;
        }
        if (!res.ok) throw new Error("search failed");
        const json = (await res.json()) as Search360Result;
        if (!cancelled) {
          setResult(json);
          setNotFound(false);
          setLoadedQueryKey(queryKey);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setNotFound(true);
          setResult(null);
          setLoadedQueryKey(queryKey);
        }
      })
      .finally(() => {
        const elapsed = Date.now() - startedAt;
        const remaining = Math.max(0, SEARCH_MIN_DISPLAY_MS - elapsed);
        settleTimer = window.setTimeout(() => {
          if (!cancelled) setLoading(false);
        }, remaining);
      });

    return () => {
      cancelled = true;
      if (settleTimer) window.clearTimeout(settleTimer);
    };
  }, [queryKey, mode, eid, app, role]);

  if (!mode || (mode === "eid" && !eid) || (mode === "app" && !app)) {
    return (
      <EmptyState
        title={t("emptyTitle")}
        description={t("emptyDescription")}
        icon="default"
      />
    );
  }

  const hasQuery =
    (mode === "eid" && !!eid) || (mode === "app" && !!app);
  const awaitingResult =
    hasQuery && (loading || loadedQueryKey !== queryKey);

  if (awaitingResult) {
    return <Executive360SearchSkeleton />;
  }

  if (notFound || !result) {
    return (
      <EmptyState
        title={t("emptyTitle")}
        description={
          mode === "eid" ? tSearch("notFoundEid") : tSearch("notFoundApp")
        }
        icon="search"
      />
    );
  }

  return <Executive360ResultView result={result} />;
}