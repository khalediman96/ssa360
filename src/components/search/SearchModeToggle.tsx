"use client";

import type { UrlSearchMode } from "@/types/360.types";
import { LiquidToggleGroup } from "@/components/ui/LiquidToggleGroup";

export function SearchModeToggle({
  mode,
  onChange,
  eidLabel,
  appLabel,
  ariaLabel,
}: {
  mode: UrlSearchMode;
  onChange: (mode: UrlSearchMode) => void;
  eidLabel: string;
  appLabel: string;
  ariaLabel: string;
}) {
  return (
    <LiquidToggleGroup
      value={mode}
      onChange={onChange}
      orientation="horizontal"
      ariaLabel={ariaLabel}
      options={[
        { id: "eid", label: eidLabel },
        { id: "app", label: appLabel },
      ]}
    />
  );
}