import type { UrlSearchMode } from "@/types/360.types";

const STORAGE_KEY = "ssa360.executive360.search.v1";

export type PersistedExecutive360Search = {
  mode: UrlSearchMode;
  eid?: string;
  app?: string;
};

export function readPersistedExecutive360Search():
  | PersistedExecutive360Search
  | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedExecutive360Search;
    if (parsed.mode !== "eid" && parsed.mode !== "app") return null;
    if (parsed.mode === "eid" && !parsed.eid?.trim()) return null;
    if (parsed.mode === "app" && !parsed.app?.trim()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writePersistedExecutive360Search(
  state: PersistedExecutive360Search,
): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* quota / private mode */
  }
}

export function clearPersistedExecutive360Search(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export function persistedSearchFromParams(
  searchParams: URLSearchParams,
): PersistedExecutive360Search | null {
  const mode = searchParams.get("mode");
  if (mode === "eid") {
    const eid = searchParams.get("eid")?.trim();
    if (!eid) return null;
    return { mode: "eid", eid };
  }
  if (mode === "app") {
    const app = searchParams.get("app")?.trim();
    if (!app) return null;
    return { mode: "app", app };
  }
  return null;
}

export function executive360SearchHref(
  state: PersistedExecutive360Search,
): string {
  const params = new URLSearchParams({ mode: state.mode });
  if (state.mode === "eid" && state.eid) params.set("eid", state.eid);
  if (state.mode === "app" && state.app) params.set("app", state.app);
  return `/executive-360?${params.toString()}`;
}