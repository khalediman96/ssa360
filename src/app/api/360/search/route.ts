import { NextRequest, NextResponse } from "next/server";
import {
  getHouseholdByAppNumber,
  getIndividualByEid,
} from "@/data/360.data";
import {
  applyHouseholdRbac,
  applyIndividualRbac,
  isManagementRole,
} from "@/lib/auth/rbac";
import { appendAuditEntry } from "@/lib/audit/audit-store";
import {
  urlModeToSearchMode,
  validateSearchQuery,
} from "@/lib/validation/search-schema";
import type { ManagementRole, UrlSearchMode } from "@/types/360.types";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const urlMode = searchParams.get("mode") as UrlSearchMode | null;
  const roleParam = searchParams.get("role");
  if (!roleParam || !isManagementRole(roleParam)) {
    return NextResponse.json({ error: "Role required" }, { status: 403 });
  }
  const role = roleParam;

  if (urlMode !== "eid" && urlMode !== "app") {
    return NextResponse.json({ error: "Invalid mode" }, { status: 400 });
  }

  const searchMode = urlModeToSearchMode(urlMode);
  const value =
    urlMode === "eid"
      ? (searchParams.get("eid") ?? "")
      : (searchParams.get("app") ?? "");

  const parsed = validateSearchQuery(searchMode, value);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query" }, { status: 400 });
  }

  const normalized = parsed.data;

  if (searchMode === "EID") {
    const record = getIndividualByEid(normalized);
    if (!record) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const payload = applyIndividualRbac(record, role);
    appendAuditEntry({
      action: "search",
      actorRole: role,
      detail: `SEARCH type=EID subject=${normalized}`,
    });
    return NextResponse.json({ view: "individual", payload });
  }

  const record = getHouseholdByAppNumber(normalized);
  if (!record) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const payload = applyHouseholdRbac(record, role);
  appendAuditEntry({
    action: "search",
    actorRole: role,
    detail: `SEARCH type=SSP_APP subject=${normalized}`,
  });
  return NextResponse.json({ view: "household", payload });
}