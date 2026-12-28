"use client";

import { useLocale } from "next-intl";
import { localizeProvenanceSourceSystem } from "@/lib/360/localize-provenance-source";
import type { DataProvenance } from "@/types/360.types";

export function DataProvenanceTag({
  provenance,
  label,
}: {
  provenance: DataProvenance;
  label?: string;
}) {
  const locale = useLocale();
  const source = localizeProvenanceSourceSystem(
    provenance.sourceSystem,
    locale,
  );

  return (
    <p className="mt-3 text-xs text-[var(--text-muted)]">
      {label ? `${label}: ` : null}
      {source} · {provenance.lastVerifiedAt}
    </p>
  );
}