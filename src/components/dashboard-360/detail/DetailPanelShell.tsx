"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export function DetailPanelShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("executive-detail-shell", className)}>{children}</div>
  );
}