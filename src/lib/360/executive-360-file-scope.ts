import type { Household360Record, Individual360Record, Search360Result } from "@/types/360.types";
import {
  executive360SearchHref,
  type PersistedExecutive360Search,
} from "@/lib/360/executive-360-search-persist";
import { activeApplication } from "@/lib/orbit/subject-strip";

export type Executive360FileScope = "household" | "individual";

export function executive360FileScopeFromResult(
  result: Search360Result,
): Executive360FileScope {
  return result.view;
}

export function householdFileSearchFromIndividual(
  record: Individual360Record,
): PersistedExecutive360Search | null {
  const app = activeApplication(record);
  const applicationNumber = app?.applicationNumber?.trim();
  if (!applicationNumber) return null;
  return { mode: "app", app: applicationNumber };
}

export function individualFileSearchFromHousehold(
  record: Household360Record,
): PersistedExecutive360Search | null {
  const eid = record.hohEid?.trim();
  if (!eid) return null;
  return { mode: "eid", eid };
}

export function oppositeFileScopeSearch(
  result: Search360Result,
): PersistedExecutive360Search | null {
  if (result.view === "individual") {
    return householdFileSearchFromIndividual(result.payload);
  }
  return individualFileSearchFromHousehold(result.payload);
}

export function executive360FileScopeHref(
  state: PersistedExecutive360Search,
): string {
  return executive360SearchHref(state);
}