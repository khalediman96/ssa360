import { cn } from "@/lib/utils/cn";
import {
  emptyStateIconSrc,
  type EmptyStateIconKey,
} from "@/lib/ui/empty-state-icons";

function EmptyStateIcon({
  icon,
  size,
}: {
  icon: EmptyStateIconKey;
  size: number;
}) {
  const src = emptyStateIconSrc(icon);
  return (
    <span
      className="ssa-empty-state__icon"
      aria-hidden
      style={{
        width: size,
        height: size,
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
      }}
    />
  );
}

export function EmptyState({
  title,
  description,
  icon = "default",
  className,
}: {
  title: string;
  description?: string;
  icon?: EmptyStateIconKey;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "ssa-empty-state ssa-empty-state--panel",
        className,
      )}
      aria-label={title}
    >
      <EmptyStateIcon icon={icon} size={48} />
      <p className="ssa-empty-state__title">{title}</p>
      {description ? (
        <p className="ssa-empty-state__description">{description}</p>
      ) : null}
    </article>
  );
}

/** Compact empty placeholder for tables, accordions, and detail panels. */
export function DetailEmptyState({
  message,
  icon = "table",
  className,
}: {
  message: string;
  icon?: EmptyStateIconKey;
  className?: string;
}) {
  return (
    <div className={cn("ssa-empty-state ssa-empty-state--inline", className)}>
      <EmptyStateIcon icon={icon} size={32} />
      <p className="ssa-empty-state__message">{message}</p>
    </div>
  );
}