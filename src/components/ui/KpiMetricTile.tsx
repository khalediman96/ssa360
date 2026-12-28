import { cn } from "@/lib/utils/cn";
import { wrapAedDisplay } from "@/components/ui/AedDisplay";

type KpiStatus = "eligible" | "active" | "amber" | "critical" | "stale";

const dotColor: Record<KpiStatus, string> = {
  eligible: "bg-[var(--ssa-success)]",
  active: "bg-[var(--ssa-success)]",
  amber: "bg-[var(--ssa-warning)]",
  critical: "bg-[var(--ssa-danger)]",
  stale: "bg-[var(--ssa-muted)]",
};

export function KpiMetricTile({
  label,
  value,
  hint,
  status = "active",
}: {
  label: string;
  value: string;
  hint?: string;
  status?: KpiStatus;
}) {
  return (
    <div className="h-full w-full rounded-lg bg-[var(--bg-surface-muted)] px-3 py-2">
      <span
        className={cn("inline-block h-2 w-2 rounded-full", dotColor[status])}
        aria-hidden
      />
      <p className="mt-1 whitespace-nowrap text-xs text-[var(--text-muted)]">
        {label}
      </p>
      <p className="ssa-kpi-value mt-0.5 whitespace-nowrap">
        {wrapAedDisplay(value)}
      </p>
      {hint ? (
        <p className="mt-0.5 whitespace-nowrap text-[11px] leading-snug text-[var(--text-muted)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}