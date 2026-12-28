"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export function TableTruncate({
  children,
  title,
  className,
  as = "span",
}: {
  children: ReactNode;
  /** Full text for hover / screen readers when truncated */
  title?: string;
  className?: string;
  as?: "span" | "p";
}) {
  const Tag = as;
  return (
    <Tag
      className={cn("executive-detail-table-truncate", className)}
      title={title}
    >
      {children}
    </Tag>
  );
}