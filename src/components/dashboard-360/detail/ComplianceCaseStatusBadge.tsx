"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";
import {
  complianceCaseStatusLabelKey,
  complianceCaseStatusTone,
  normalizeComplianceCaseStatus,
  type ComplianceCaseStatusTone as Tone,
} from "@/lib/compliance/compliance-case-status-display";
import type { ComplianceCaseStatus } from "@/types/360.types";
import { MemberTableChip } from "@/components/dashboard-360/detail/MemberTableChip";

export function ComplianceCaseStatusBadge({
  status,
  className,
}: {
  status: ComplianceCaseStatus | string;
  className?: string;
}) {
  const t = useTranslations("detail.complianceCaseStatus");
  const normalized = normalizeComplianceCaseStatus(status);
  const tone = complianceCaseStatusTone(normalized);
  const label = t(complianceCaseStatusLabelKey(normalized));

  if (normalized === "ActionRequired") {
    return (
      <MemberTableChip tone="warning" className={className}>
        {label}
      </MemberTableChip>
    );
  }

  return (
    <span
      className={cn(
        "executive-coc-status executive-compliance-status",
        toneClass(tone),
        className,
      )}
    >
      {label}
    </span>
  );
}

function toneClass(tone: Tone): string {
  return `executive-compliance-status--${tone}`;
}