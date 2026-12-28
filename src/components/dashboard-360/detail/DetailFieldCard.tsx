"use client";

import type { ReactNode } from "react";

export function DetailFieldCard({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="executive-coc-detail-field executive-detail-field-card">
      <span className="executive-coc-detail-field__label">{label}</span>
      <div className="executive-coc-detail-field__value">{children}</div>
    </div>
  );
}