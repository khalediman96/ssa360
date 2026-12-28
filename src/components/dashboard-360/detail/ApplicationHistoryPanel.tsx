"use client";

import { useLocale, useTranslations } from "next-intl";
import type { MilestoneStep, TimelineEvent } from "@/types/360.types";
import { ApplicationHistoryStepper } from "@/components/dashboard-360/detail/ApplicationHistoryStepper";
import { DetailDataTable } from "@/components/dashboard-360/detail/DetailDataTable";
import { DetailTableAccordion } from "@/components/dashboard-360/detail/DetailTableAccordion";
import { pickLocalized } from "@/lib/utils/localized";
import { resolveTimelineApplicationVersion } from "@/lib/360/timeline-application-version";

export function ApplicationHistoryPanel({
  milestoneSteps,
  statusAuditLog,
  defaultApplicationVersion = "v4",
}: {
  milestoneSteps?: MilestoneStep[];
  statusAuditLog?: TimelineEvent[];
  defaultApplicationVersion?: string;
}) {
  const locale = useLocale();
  const tDetail = useTranslations("detail");

  const auditRows = statusAuditLog ?? [];
  const milestones = milestoneSteps ?? [];

  return (
    <div className="application-history-panel space-y-8">
      {milestones.length ? (
        <section aria-labelledby="application-history-milestones">
          <h3
            id="application-history-milestones"
            className="mb-3 text-sm font-semibold text-[var(--ssa-earth)] dark:text-[var(--text-primary)]"
          >
            {tDetail("applicationHistory.milestoneTitle")}
          </h3>
          <ApplicationHistoryStepper
            steps={milestones}
            locale={locale}
            defaultApplicationVersion={defaultApplicationVersion}
          />
        </section>
      ) : null}

      <section aria-label={tDetail("applicationHistory.auditTitle")}>
        <DetailTableAccordion title={tDetail("applicationHistory.auditTitle")}>
          <DetailDataTable
            compact
            pageSize={5}
            columns={[
            {
              key: "date",
              header: tDetail("applicationHistory.columns.date"),
              render: (e) => e.date,
            },
            {
              key: "event",
              header: tDetail("applicationHistory.columns.event"),
              render: (e) => pickLocalized(e.eventTitle, locale),
            },
            {
              key: "ver",
              header: tDetail("applicationHistory.columns.version"),
              render: (e) =>
                resolveTimelineApplicationVersion(e, defaultApplicationVersion),
            },
            {
              key: "old",
              header: tDetail("applicationHistory.columns.oldStatus"),
              render: (e) => e.oldStatus ?? "—",
            },
            {
              key: "new",
              header: tDetail("applicationHistory.columns.newStatus"),
              render: (e) => e.newStatus ?? "—",
            },
            {
              key: "reason",
              header: tDetail("applicationHistory.columns.reason"),
              render: (e) =>
                e.reason ? pickLocalized(e.reason, locale) : "—",
            },
          ]}
            rows={auditRows}
            getRowKey={(e) => e.id}
          />
        </DetailTableAccordion>
      </section>
    </div>
  );
}