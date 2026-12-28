"use client";

import type { AlertSeverity } from "@/types/360.types";
import { cn } from "@/lib/utils/cn";

type SeverityLevel = "high" | "medium" | "low";

function severityLevel(severity: AlertSeverity): SeverityLevel {
  switch (severity) {
    case "CRITICAL":
      return "high";
    case "WARNING":
      return "medium";
  }
  return "low";
}

const LABELS: Record<SeverityLevel, { en: string; ar: string }> = {
  high: { en: "High", ar: "عالي" },
  medium: { en: "Medium", ar: "متوسط" },
  low: { en: "Low", ar: "منخفض" },
};

export function ManagementSeverityChip({
  severity,
  locale,
  className,
}: {
  severity: AlertSeverity;
  locale: string;
  className?: string;
}) {
  const level = severityLevel(severity);
  const label = locale === "ar" ? LABELS[level].ar : LABELS[level].en;

  return (
    <span
      className={cn(
        "executive-info-chip executive-table-tag",
        `executive-info-chip--${level}`,
        className,
      )}
    >
      {label}
    </span>
  );
}