import { cn } from "@/lib/utils/cn";

export function StatRow({
  label,
  value,
  layout = "horizontal",
  className,
}: {
  label: string;
  value: React.ReactNode;
  layout?: "horizontal" | "vertical";
  className?: string;
}) {
  return (
    <div
      className={cn(
        layout === "horizontal"
          ? "flex items-baseline justify-between gap-4 py-1.5"
          : "flex flex-col gap-0.5 py-1.5",
        className,
      )}
    >
      <dt className="text-xs text-[var(--ssa-muted)]">{label}</dt>
      <dd className="text-sm font-medium text-[var(--ssa-earth)]">{value}</dd>
    </div>
  );
}