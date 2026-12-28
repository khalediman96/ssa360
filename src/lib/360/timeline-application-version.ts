import type { TimelineEvent } from "@/types/360.types";

/** Resolve application version for timeline / audit rows (never blank in UI). */
export function resolveTimelineApplicationVersion(
  event: Pick<TimelineEvent, "applicationVersion" | "date">,
  fallback = "v4",
): string {
  const explicit = event.applicationVersion?.trim();
  if (explicit) return explicit;

  const parsed = parseDdMmYyyy(event.date);
  if (parsed) {
    const t = parsed.getTime();
    const v1End = parseDdMmYyyy("29/06/2026")?.getTime();
    const v3End = parseDdMmYyyy("30/09/2026")?.getTime();
    if (v1End != null && t < v1End) return "v1";
    if (v3End != null && t < v3End) return "v3";
    return "v4";
  }

  const fb = fallback.trim() || "v4";
  return /^v/i.test(fb) ? fb : `v${fb}`;
}

function parseDdMmYyyy(value: string): Date | null {
  const m = value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  return Number.isNaN(d.getTime()) ? null : d;
}