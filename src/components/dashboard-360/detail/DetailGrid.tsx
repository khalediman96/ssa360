"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export function DetailGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("executive-detail-grid", className)}>{children}</div>
  );
}