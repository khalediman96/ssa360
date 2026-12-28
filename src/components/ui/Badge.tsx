import { cn } from "@/lib/utils/cn";

/** ssa-skills `badge-status-label` variants */
export type SsaBadgeVariant =
  | "pending"
  | "verified"
  | "cancelled"
  | "returned"
  | "awaiting"
  | "agenda"
  | "neutral";

export type BadgeTone = "success" | "warning" | "danger" | "neutral";

const TONE_TO_SSA_VARIANT: Record<BadgeTone, SsaBadgeVariant> = {
  success: "verified",
  warning: "awaiting",
  danger: "pending",
  neutral: "neutral",
};

export function Badge({
  className,
  children,
  tone = "neutral",
  variant,
}: {
  className?: string;
  children: React.ReactNode;
  /** Maps to ssa-skills badge tones when `variant` is omitted. */
  tone?: BadgeTone;
  /** Explicit `ssa-badge--*` from ssa-skills badge-status-label. */
  variant?: SsaBadgeVariant;
}) {
  const ssaVariant = variant ?? TONE_TO_SSA_VARIANT[tone];

  return (
    <span className={cn("ssa-badge", `ssa-badge--${ssaVariant}`, className)}>
      {children}
    </span>
  );
}

/** Stage pill from the same ssa-skills module (`.ssa-stage-pill`). */
export function StagePill({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <span className={cn("ssa-stage-pill", className)}>{children}</span>;
}