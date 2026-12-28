"use client";

import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import type { DetailAttentionTone } from "@/lib/360/detail-attention";
import { DetailAttentionDot } from "@/components/dashboard-360/detail/DetailAttentionDot";
import { cn } from "@/lib/utils/cn";

export function SectionCard({
  title,
  children,
  className,
  action,
  attentionTone,
}: {
  title: string;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
  attentionTone?: DetailAttentionTone;
}) {
  return (
    <Card
      className={cn(
        "border-0 bg-transparent shadow-none dark:bg-transparent",
        className,
      )}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
        <CardTitle className="executive-section-card__title text-base">
          {attentionTone ? <DetailAttentionDot tone={attentionTone} /> : null}
          <span>{title}</span>
        </CardTitle>
        {action}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}