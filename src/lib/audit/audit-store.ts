import type { ManagementRole, ClientAuditAction } from "@/types/360.types";

export interface ServerAuditEntry {
  id: string;
  timestamp: string;
  action: ClientAuditAction;
  actorRole: ManagementRole;
  detail: string;
}

const MAX_ENTRIES = 200;

let entries: ServerAuditEntry[] = [];

function newId(): string {
  return `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function appendAuditEntry(
  partial: Omit<ServerAuditEntry, "id" | "timestamp"> & {
    timestamp?: string;
  },
): ServerAuditEntry {
  const entry: ServerAuditEntry = {
    id: newId(),
    timestamp: partial.timestamp ?? new Date().toISOString(),
    action: partial.action,
    actorRole: partial.actorRole,
    detail: partial.detail,
  };
  entries = [entry, ...entries].slice(0, MAX_ENTRIES);
  return entry;
}

export function listAuditEntries(): ServerAuditEntry[] {
  return [...entries];
}