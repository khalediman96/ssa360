"use client";

import { cn } from "@/lib/utils/cn";
import type { EmpowermentSlaRagView } from "@/lib/360/empowerment-sla-rag";
import {
  empowermentSlaZoneDisplayLabel,
  empowermentSlaZoneValueTone,
} from "@/lib/360/empowerment-sla-rag";

export function EmpowermentSlaRagMeter({
  rag,
  locale,
  className,
  notApplicableLabel,
  exceededLabel,
  showValueLine = true,
}: {
  rag: EmpowermentSlaRagView;
  locale: string;
  className?: string;
  notApplicableLabel: string;
  exceededLabel: (over: number) => string;
  /** When false, only the gradient track + marker (e.g. beside a RAG badge). */
  showValueLine?: boolean;
}) {
  if (!rag.applicable) {
    return (
      <div className={cn("empowerment-sla-rag", className)}>
        <p className="executive-summary-icon-card__value">{notApplicableLabel}</p>
      </div>
    );
  }

  const zoneLabel = empowermentSlaZoneDisplayLabel(rag.zone, locale);
  const tone = empowermentSlaZoneValueTone(rag.zone);
  const headroomPct = Math.round(rag.headroomRatio * 100);

  const valueLine =
    rag.exceededByDays > 0
      ? `${zoneLabel} · ${exceededLabel(rag.exceededByDays)}`
      : `${zoneLabel} · ${rag.days}d`;

  return (
    <div className={cn("empowerment-sla-rag", className)}>
      {showValueLine ? (
        <p
          className={cn(
            "empowerment-sla-rag__value executive-summary-icon-card__value",
            tone === "positive" &&
              "executive-summary-icon-card__value--positive",
            tone === "warning" &&
              "executive-summary-icon-card__value--warning",
            tone === "negative" &&
              "executive-summary-icon-card__value--negative",
          )}
        >
          {valueLine}
        </p>
      ) : null}
      <div
        className="empowerment-sla-rag__track"
        role="img"
        aria-label={`${zoneLabel}, ${rag.days} of ${rag.ruleThresholdDays} days`}
      >
        <span
          className="empowerment-sla-rag__marker"
          style={{ left: `${headroomPct}%` }}
        />
      </div>
      <p className="empowerment-sla-rag__scale" aria-hidden>
        <span>{locale === "ar" ? "تجاوز" : "Over"}</span>
        <span>{locale === "ar" ? "في الوقت" : "On time"}</span>
      </p>
    </div>
  );
}