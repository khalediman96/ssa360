export type ThemePreference = "light" | "dark" | "system";

export const THEME_STORAGE_KEY = "ssp360-theme";

export function parseStoredTheme(raw: string | null): ThemePreference {
  if (raw === "light" || raw === "dark" || raw === "system") return raw;
  return "system";
}

const THEME_COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 365;

export function resolveTheme(theme: ThemePreference): "light" | "dark" {
  if (theme === "light" || theme === "dark") return theme;
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/** Server render: only explicit light/dark; `system` falls back to light until client resolves. */
export function resolveThemeOnServer(theme: ThemePreference): "light" | "dark" {
  if (theme === "dark") return "dark";
  return "light";
}

export function persistThemePreference(theme: ThemePreference) {
  if (typeof window === "undefined") return;
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  document.cookie = `${THEME_STORAGE_KEY}=${encodeURIComponent(theme)};path=/;max-age=${THEME_COOKIE_MAX_AGE_SEC};SameSite=Lax`;
}

export function applyThemeToDocument(resolved: "light" | "dark") {
  document.documentElement.dataset.theme = resolved;
  document.documentElement.classList.toggle("dark", resolved === "dark");
}

/** Visible theme on `<html>` (class + data-theme). */
export function readResolvedFromDocument(): "light" | "dark" {
  if (typeof document === "undefined") return "light";
  const root = document.documentElement;
  if (root.classList.contains("dark")) return "dark";
  const fromData = root.dataset.theme;
  if (fromData === "dark") return "dark";
  return "light";
}
