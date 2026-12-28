"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type MemberTableChipTone =
  | "positive"
  | "negative"
  | "neutral"
  | "warning";

export function MemberTableChip({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: MemberTableChipTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "executive-member-chip executive-table-tag",
        `executive-member-chip--${tone}`,
        className,
      )}
    >
      {children}
    </span>
  );
}