"use client";

import { useTranslations } from "next-intl";
import { useDemoSession } from "@/providers/DemoSessionProvider";
import { SlideOverDrawer } from "@/components/ui/SlideOverDrawer";
import { formatDateDdMmYyyy } from "@/lib/utils/formatters";
import { DetailEmptyState } from "@/components/ui/EmptyState";

export function AuditTrailDrawer() {
  const t = useTranslations("audit");
  const { auditLog, auditDrawerOpen, setAuditDrawerOpen } = useDemoSession();

  return (
    <SlideOverDrawer
      open={auditDrawerOpen}
      onClose={() => setAuditDrawerOpen(false)}
      title={t("title")}
    >
      {auditLog.length === 0 ? (
        <DetailEmptyState message={t("empty")} icon="timeline" />
      ) : (
        <ul className="space-y-3">
          {auditLog.map((entry) => (
            <li
              key={entry.id}
              className="rounded-lg border border-[var(--ssa-border)] p-3 text-sm"
            >
              <p className="font-medium text-[var(--ssa-earth)]">
                {entry.action === "search"
                  ? t("search")
                  : entry.action === "export"
                    ? t("export")
                    : entry.action === "role_login"
                      ? t("roleLogin")
                      : entry.action === "section_access"
                        ? t("sectionAccess")
                        : t("tabView")}
              </p>
              <p className="text-[var(--ssa-muted)]">{entry.detail}</p>
              {entry.searchType && entry.searchedIdentifier ? (
                <p className="mt-1 text-xs text-[var(--ssa-muted)] tabular-nums">
                  {entry.searchType}: {entry.searchedIdentifier}
                </p>
              ) : null}
              {entry.sectionsAccessed?.length ? (
                <p className="mt-1 text-xs text-[var(--ssa-muted)]">
                  {entry.sectionsAccessed.join(" · ")}
                </p>
              ) : null}
              {entry.exportTriggered ? (
                <p className="mt-1 text-xs font-medium text-[var(--ssa-primary)]">
                  Export
                </p>
              ) : null}
              <p className="mt-1 text-xs text-[var(--ssa-muted)]">
                {formatDateDdMmYyyy(entry.timestamp)} · {entry.actorRole}
              </p>
            </li>
          ))}
        </ul>
      )}
    </SlideOverDrawer>
  );
}