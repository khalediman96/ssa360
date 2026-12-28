import type { ThresholdZone } from "@/types/360.types";

/** When elapsed days reach this fraction of the rule threshold → amber. */
export const EMPOWERMENT_SLA_AMBER_RATIO = 0.8;

export type EmpowermentSlaRagView = {
  applicable: boolean;
  zone: ThresholdZone;
  /** Days activatable without registration (elapsed). */
  days: number;
  ruleThresholdDays: number;
  /** 0 = at/over limit (red end), 1 = full headroom (green end). */
  headroomRatio: number;
  exceededByDays: number;
};

export function empowermentSlaApplicable(
  activatableStatus: "Activatable" | "Non-Activatable",
): boolean {
  return activatableStatus === "Activatable";
}

export function deriveEmpowermentSlaZone(
  days: number,
  ruleThresholdDays: number,
): ThresholdZone {
  if (ruleThresholdDays <= 0) return "GREEN";
  if (days > ruleThresholdDays) return "RED";
  if (days >= ruleThresholdDays * EMPOWERMENT_SLA_AMBER_RATIO) return "AMBER";
  return "GREEN";
}

export function empowermentSlaHeadroomRatio(
  days: number,
  ruleThresholdDays: number,
): number {
  if (ruleThresholdDays <= 0) return 1;
  if (days > ruleThresholdDays) return 0;
  return Math.max(0, (ruleThresholdDays - days) / ruleThresholdDays);
}

export function buildEmpowermentSlaRagView(
  activatableStatus: "Activatable" | "Non-Activatable",
  sla: {
    days: number;
    zone?: ThresholdZone;
    ruleThresholdDays: number;
  },
): EmpowermentSlaRagView {
  const { days, ruleThresholdDays } = sla;
  const applicable = empowermentSlaApplicable(activatableStatus);
  const zone = applicable
    ? deriveEmpowermentSlaZone(days, ruleThresholdDays)
    : "GREEN";
  const headroomRatio = applicable
    ? empowermentSlaHeadroomRatio(days, ruleThresholdDays)
    : 0;
  const exceededByDays =
    applicable && days > ruleThresholdDays ? days - ruleThresholdDays : 0;

  return {
    applicable,
    zone: applicable ? zone : "GREEN",
    days,
    ruleThresholdDays,
    headroomRatio,
    exceededByDays,
  };
}

export function empowermentSlaZoneDisplayLabel(
  zone: ThresholdZone,
  locale: string,
): string {
  const ar = locale === "ar";
  if (zone === "GREEN") return ar ? "أخضر" : "Green";
  if (zone === "AMBER") return ar ? "كهرماني" : "Amber";
  return ar ? "أحمر" : "Red";
}

export function empowermentSlaZoneValueTone(
  zone: ThresholdZone,
): "positive" | "warning" | "negative" | undefined {
  if (zone === "GREEN") return "positive";
  if (zone === "AMBER") return "warning";
  if (zone === "RED") return "negative";
  return undefined;
}