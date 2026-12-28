/** SSA kit empty / no-data icons (`ssa-skills` → `assets/icons/standard`). */
export type EmptyStateIconKey =
  | "default"
  | "table"
  | "search"
  | "alerts"
  | "timeline"
  | "chart"
  | "list";

const ICON_FILE: Record<EmptyStateIconKey, string> = {
  default: "info-empty.svg",
  table: "multiple-pages-empty.svg",
  search: "eye-empty.svg",
  alerts: "chat-bubble-empty.svg",
  timeline: "frame-alt-empty.svg",
  chart: "glass-empty.svg",
  list: "bookmark-empty.svg",
};

export function emptyStateIconSrc(key: EmptyStateIconKey = "default"): string {
  return `/assets/icons/standard/${ICON_FILE[key]}`;
}