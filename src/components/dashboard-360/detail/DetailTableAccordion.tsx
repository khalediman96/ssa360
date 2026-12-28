"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { DetailAttentionTone } from "@/lib/360/detail-attention";
import { cn } from "@/lib/utils/cn";
import { DetailAttentionDot } from "@/components/dashboard-360/detail/DetailAttentionDot";

export function DetailTableAccordionStack({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("executive-detail-accordion-stack", className)}>
      {children}
    </div>
  );
}

export function DetailTableAccordion({
  title,
  children,
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  className,
  attentionTone,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  /** Orbit-aligned dot when this block needs action or follow-up. */
  attentionTone?: DetailAttentionTone;
}) {
  const [openUncontrolled, setOpenUncontrolled] = useState(defaultOpen);
  const open = openProp ?? openUncontrolled;
  const setOpen = onOpenChange ?? setOpenUncontrolled;
  const panelId = useId();

  return (
    <div
      className={cn("executive-detail-accordion", open && "is-open", className)}
    >
      <button
        type="button"
        className="executive-detail-accordion__trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          const next = !open;
          if (onOpenChange) onOpenChange(next);
          else setOpenUncontrolled(next);
        }}
      >
        <span className="executive-detail-accordion__title">
          {attentionTone ? <DetailAttentionDot tone={attentionTone} /> : null}
          <span>{title}</span>
        </span>
        <ChevronDown
          className="executive-detail-accordion__chevron"
          aria-hidden
          strokeWidth={2}
        />
      </button>
      <div
        className={cn(
          "executive-detail-accordion__panel-wrap",
          open && "is-open",
        )}
      >
        <div
          id={panelId}
          className="executive-detail-accordion__panel"
          role="region"
          aria-label={title}
          aria-hidden={!open}
        >
          {children}
        </div>
      </div>
    </div>
  );
}