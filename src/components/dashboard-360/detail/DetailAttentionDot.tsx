"use client";

import type { DetailAttentionTone } from "@/lib/360/detail-attention";

export function DetailAttentionDot({
  tone,
  className,
  title,
}: {
  tone: DetailAttentionTone;
  className?: string;
  /** Optional accessible name when the dot carries meaning alone. */
  title?: string;
}) {
  void tone;
  void className;
  void title;
  return null;
}