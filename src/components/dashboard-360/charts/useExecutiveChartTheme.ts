"use client";

import { useEffect, useState } from "react";

export type ExecutiveChartTheme = {
  barPaid: string;
  barHold: string;
  barScheduled: string;
  grid: string;
  tick: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipText: string;
  cursor: string;
  barBenefit: string;
  isDark: boolean;
  areaFillTopOpacity: number;
  areaFillBottomOpacity: number;
  dotRing: string;
};

const LIGHT: ExecutiveChartTheme = {
  barPaid: "#bf8521",
  barHold: "#92400e",
  barScheduled: "#9a9085",
  grid: "#e8e2d8",
  tick: "#6f5b40",
  tooltipBg: "#ffffff",
  tooltipBorder: "#d9cfc0",
  tooltipText: "#442b00",
  cursor: "rgba(158, 107, 23, 0.12)",
  barBenefit: "#6f5b40",
  isDark: false,
  areaFillTopOpacity: 0.28,
  areaFillBottomOpacity: 0.04,
  dotRing: "#ffffff",
};

function readTheme(): ExecutiveChartTheme {
  if (typeof document === "undefined") return LIGHT;
  const root = document.documentElement;
  const s = getComputedStyle(root);
  const isDark =
    root.classList.contains("dark") ||
    root.getAttribute("data-theme") === "dark";

  const read = (token: string, fallback: string) =>
    s.getPropertyValue(token).trim() || fallback;

  return {
    barPaid: isDark ? "#e8c878" : read("--ssa-primary", LIGHT.barPaid),
    barHold: isDark ? "#f0a86a" : read("--status-warning-text", LIGHT.barHold),
    barScheduled: isDark ? "#c4b8a8" : read("--text-muted", LIGHT.barScheduled),
    grid: isDark
      ? "rgba(244, 240, 232, 0.14)"
      : read("--border-subtle", LIGHT.grid),
    tick: isDark
      ? read("--text-secondary", "#d4c9b8")
      : read("--text-secondary", LIGHT.tick),
    tooltipBg: read("--bg-surface", LIGHT.tooltipBg),
    tooltipBorder: isDark
      ? "rgba(244, 240, 232, 0.2)"
      : read("--border-strong", LIGHT.tooltipBorder),
    tooltipText: read("--text-primary", LIGHT.tooltipText),
    cursor: isDark ? "rgba(232, 200, 120, 0.22)" : LIGHT.cursor,
    barBenefit: isDark ? "#f0d890" : read("--ssa-brown", LIGHT.barBenefit),
    isDark,
    areaFillTopOpacity: isDark ? 0.52 : LIGHT.areaFillTopOpacity,
    areaFillBottomOpacity: isDark ? 0.1 : LIGHT.areaFillBottomOpacity,
    dotRing: isDark ? "#1c1610" : LIGHT.dotRing,
  };
}

export function useExecutiveChartTheme(): ExecutiveChartTheme {
  const [theme, setTheme] = useState<ExecutiveChartTheme>(LIGHT);

  useEffect(() => {
    const apply = () => setTheme(readTheme());
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  return theme;
}

export const PAYMENT_CHART_HEIGHT = 240;
export const SUPPORT_CHART_HEIGHT = 128;