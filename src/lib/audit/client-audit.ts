import type { ClientAuditEntry } from "@/types/360.types";

export function appendSectionAccess(
  entry: Omit<ClientAuditEntry, "id" | "timestamp">,
  section: string,
): Omit<ClientAuditEntry, "id" | "timestamp"> {
  const prev = entry.sectionsAccessed ?? [];
  if (prev.includes(section)) return entry;
  return { ...entry, sectionsAccessed: [...prev, section] };
}