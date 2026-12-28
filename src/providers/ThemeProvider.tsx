"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  parseStoredTheme,
  persistThemePreference,
  resolveTheme,
  resolveThemeOnServer,
  type ThemePreference,
} from "@/lib/theme/storage";

type ThemeContextValue = {
  theme: ThemePreference;
  resolved: "light" | "dark";
  /** False until after hydration (useSyncExternalStore server snapshot). */
  themeReady: boolean;
  setTheme: (theme: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_EVENT = "ssp360-theme-change";

type ThemeSnapshot = {
  theme: ThemePreference;
  resolved: "light" | "dark";
  ready: boolean;
};

/** Stable reference when theme/resolved unchanged — new objects every read cause infinite re-renders. */
let clientThemeSnapshot: ThemeSnapshot = {
  theme: "system",
  resolved: "light",
  ready: false,
};

function readThemeSnapshot(): ThemeSnapshot {
  const theme = parseStoredTheme(localStorage.getItem(THEME_STORAGE_KEY));
  const resolved = resolveTheme(theme);
  if (
    clientThemeSnapshot.ready &&
    clientThemeSnapshot.theme === theme &&
    clientThemeSnapshot.resolved === resolved
  ) {
    return clientThemeSnapshot;
  }
  clientThemeSnapshot = { theme, resolved, ready: true };
  return clientThemeSnapshot;
}

function subscribeTheme(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_EVENT, onChange);
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_EVENT, onChange);
    mq.removeEventListener("change", onChange);
  };
}

function invalidateThemeSnapshotCache() {
  clientThemeSnapshot = {
    theme: "system",
    resolved: "light",
    ready: false,
  };
}

export function ThemeProvider({
  children,
  initialPreference = "system",
  initialResolved,
}: {
  children: React.ReactNode;
  initialPreference?: ThemePreference;
  initialResolved?: "light" | "dark";
}) {
  const serverResolved =
    initialResolved ?? resolveThemeOnServer(initialPreference);

  const serverSnapshot = useMemo(
    (): ThemeSnapshot => ({
      theme: initialPreference,
      resolved: serverResolved,
      ready: false,
    }),
    [initialPreference, serverResolved],
  );

  const snapshot = useSyncExternalStore(
    subscribeTheme,
    readThemeSnapshot,
    () => serverSnapshot,
  );

  useLayoutEffect(() => {
    invalidateThemeSnapshotCache();
    const fresh = readThemeSnapshot();
    persistThemePreference(fresh.theme);
    applyThemeToDocument(fresh.resolved);
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);

  useEffect(() => {
    if (!snapshot.ready) return;
    applyThemeToDocument(snapshot.resolved);
  }, [snapshot.ready, snapshot.resolved]);

  const setTheme = useCallback((next: ThemePreference) => {
    persistThemePreference(next);
    invalidateThemeSnapshotCache();
    applyThemeToDocument(resolveTheme(next));
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);

  const value = useMemo(
    () => ({
      theme: snapshot.theme,
      resolved: snapshot.resolved,
      themeReady: snapshot.ready,
      setTheme,
    }),
    [snapshot.theme, snapshot.resolved, snapshot.ready, setTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}