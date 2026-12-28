import { cn } from "@/lib/utils/cn";

const CHECK_SRC = "/assets/icons/standard/check.svg";
const CANCEL_SRC = "/assets/icons/standard/cancel.svg";

/** Active / inactive mark using SSA standard icons (check / cancel). */
export function DeductionActiveIcon({
  active,
  activeLabel,
  inactiveLabel,
}: {
  active: boolean;
  activeLabel: string;
  inactiveLabel: string;
}) {
  const label = active ? activeLabel : inactiveLabel;
  const src = active ? CHECK_SRC : CANCEL_SRC;

  return (
    <span
      className={cn(
        "executive-deduction-active-icon",
        active ? "is-active" : "is-inactive",
      )}
    >
      <span
        className="executive-deduction-active-icon__glyph"
        aria-hidden
        style={{
          WebkitMaskImage: `url(${src})`,
          maskImage: `url(${src})`,
        }}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}