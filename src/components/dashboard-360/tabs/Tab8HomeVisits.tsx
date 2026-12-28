"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Household360Record, Individual360Record } from "@/types/360.types";
import { DetailDataTable } from "@/components/dashboard-360/detail/DetailDataTable";
import { DetailTableAccordion } from "@/components/dashboard-360/detail/DetailTableAccordion";
import {
  DetailLinedTabs,
  type DetailLinedTabsLayout,
} from "@/components/dashboard-360/detail/DetailLinedTabs";
import { SectionCard } from "@/components/dashboard-360/detail/SectionCard";
import { SummaryStatTiles } from "@/components/dashboard-360/detail/SummaryStatTiles";
import { HomeVisitWorkspace } from "@/components/dashboard-360/detail/HomeVisitWorkspace";
import {
  getHomeVisitRollupContext,
  getHomeVisits,
} from "@/lib/360/detail-selectors";
import { formatCocDisplayDate } from "@/lib/coc/coc-display";
import {
  displayVisitId,
  visitMatchesStatusFilter,
  visitSlaClass,
  type VisitStatusFilter,
} from "@/lib/360/home-visit-display";
import {
  countVisitsSlaAtRisk,
  resolveVisitSlaStatus,
} from "@/lib/360/home-visit-sla";
import { pickLocalized } from "@/lib/utils/localized";
import { useApplyDetailSubTab } from "@/lib/360/use-apply-detail-sub-tab";
import { ROLE_PERMISSION_MATRIX } from "@/lib/auth/rbac";
import { useDemoSession } from "@/providers/DemoSessionProvider";
import { cn } from "@/lib/utils/cn";

const VISIT_SUB_TABS = ["overview", "history"] as const;

export function Tab8HomeVisits({
  data,
  detailSubTab,
  onDetailSubTabHandled,
  layout = "tabbed",
}: {
  data: Individual360Record | Household360Record;
  detailSubTab?: string;
  onDetailSubTabHandled?: () => void;
  layout?: DetailLinedTabsLayout;
}) {
  const locale = useLocale();
  const tDetail = useTranslations("detail");
  const t = useTranslations("detail.homeVisits");
  const { role } = useDemoSession();
  const visits = getHomeVisits(data);
  const context = getHomeVisitRollupContext(data);
  const completed = visits.filter((v) => v.status === "Completed").length;
  const scheduled = visits.filter(
    (v) => v.status === "Scheduled" || v.status === "Pending",
  ).length;
  const overdue = visits.filter(
    (v) => v.status === "Overdue",
  ).length;
  const cancelled = visits.filter((v) => v.status === "Cancelled").length;
  const slaAtRisk = countVisitsSlaAtRisk(visits);
  const [subTab, setSubTab] = useState<"overview" | "history">("overview");
  const [statusFilter, setStatusFilter] = useState<VisitStatusFilter>("all");
  const [selectedId, setSelectedId] = useState(
    () => visits.find((v) => v.visitId === "SC-603")?.id ?? visits[0]?.id,
  );

  const statusFilteredVisits = useMemo(
    () =>
      visits.filter((v) => visitMatchesStatusFilter(v.status, statusFilter)),
    [visits, statusFilter],
  );

  useApplyDetailSubTab(
    subTab,
    setSubTab,
    detailSubTab,
    VISIT_SUB_TABS,
    onDetailSubTabHandled,
  );

  const selected = useMemo(
    () => visits.find((v) => v.id === selectedId) ?? visits[0],
    [visits, selectedId],
  );

  const canViewEvidence = role
    ? ROLE_PERMISSION_MATRIX[role].canViewHomeVisitEvidence
    : false;

  const tabs = [
    { id: "overview", label: t("subTabOverview") },
    { id: "history", label: t("subTabHistory") },
  ];

  const statusFilters: { id: VisitStatusFilter; label: string }[] = [
    { id: "all", label: t("filterAll") },
    { id: "completed", label: t("filterCompleted") },
    { id: "scheduled", label: t("filterScheduled") },
    { id: "overdue", label: t("filterOverdue") },
    { id: "cancelled", label: t("filterCancelled") },
  ];

  function slaLabel(sla: ReturnType<typeof resolveVisitSlaStatus>): string {
    switch (sla) {
      case "OnTrack":
        return t("slaOnTrack");
      case "DueSoon":
        return t("slaDueSoon");
      case "Overdue":
        return t("slaOverdue");
      default:
        return t("slaNotApplicable");
    }
  }

  function statusLabel(status: (typeof visits)[0]["status"]): string {
    switch (status) {
      case "Completed":
        return t("statusCompleted");
      case "Scheduled":
        return t("statusScheduled");
      case "Pending":
        return t("statusPending");
      case "Overdue":
        return t("statusOverdue");
      case "Cancelled":
        return t("statusCancelled");
      default:
        return status;
    }
  }

  const renderVisitPanel = (sub: (typeof VISIT_SUB_TABS)[number]): ReactNode => {
    if (sub === "overview") {
      return (
        <div className="space-y-4">
          <SummaryStatTiles
            illustrationTheme="visit"
            items={[
              {
                label: t("kpiTotal"),
                value: String(visits.length),
                iconKey: "totalVisits",
              },
              {
                label: t("kpiCompleted"),
                value: String(completed),
                iconKey: "completedVisits",
              },
              {
                label: t("kpiScheduled"),
                value: String(scheduled),
                iconKey: "scheduledVisits",
              },
              {
                label: t("kpiOverdue"),
                value: String(overdue),
                iconKey: "overdueVisits",
              },
              {
                label: t("kpiCancelled"),
                value: String(cancelled),
                iconKey: "cancelledVisits",
              },
              {
                label: t("kpiSlaAtRisk"),
                value: String(slaAtRisk),
                iconKey: "slaAtRiskVisits",
              },
            ]}
          />
          <SectionCard title={t("workspaceTitle")}>
            <div className="executive-visit-overview__status-filter">
              <div
                className="executive-coc-segmented"
                role="tablist"
                aria-label={t("filterAria")}
              >
                {statusFilters.map((f, index) => (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === f.id}
                    className={cn(
                      "executive-coc-segmented__btn",
                      statusFilter === f.id && "is-active",
                      index === 0 && "is-first",
                      index === statusFilters.length - 1 && "is-last",
                    )}
                    onClick={() => {
                      setStatusFilter(f.id);
                      const nextPool = visits.filter((v) =>
                        visitMatchesStatusFilter(v.status, f.id),
                      );
                      if (
                        selectedId &&
                        !nextPool.some((v) => v.id === selectedId) &&
                        nextPool[0]
                      ) {
                        setSelectedId(nextPool[0].id);
                      }
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <HomeVisitWorkspace
              visits={statusFilteredVisits}
              selectedId={selected?.id}
              onSelect={(id) => setSelectedId(id)}
              context={context}
              locale={locale}
              canViewEvidence={canViewEvidence}
            />
          </SectionCard>
        </div>
      );
    }
    if (sub === "history") {
      return (
        <DetailTableAccordion title={t("subTabHistory")}>
          <DetailDataTable
          columns={[
            {
              key: "visitId",
              header: t("registerVisitId"),
              render: (v) => displayVisitId(v),
            },
            {
              key: "type",
              header: t("visitType"),
              render: (v) => pickLocalized(v.visitType, locale),
            },
            {
              key: "scheduled",
              header: t("registerScheduled"),
              render: (v) => formatCocDisplayDate(v.visitDate, locale),
            },
            {
              key: "status",
              header: t("visitStatus"),
              render: (v) => statusLabel(v.status),
            },
            {
              key: "sla",
              header: t("registerSla"),
              render: (v) => {
                const sla = resolveVisitSlaStatus(v);
                return (
                  <span
                    className={cn("executive-visit-sla", visitSlaClass(sla))}
                  >
                    {slaLabel(sla)}
                  </span>
                );
              },
            },
            {
              key: "officer",
              header: t("registerOfficer"),
              render: (v) => pickLocalized(v.visitors, locale),
            },
          ]}
          rows={visits}
          getRowKey={(v) => v.id}
          onRowClick={(v) => {
            setSelectedId(v.id);
            setSubTab("overview");
          }}
          />
        </DetailTableAccordion>
      );
    }
    return null;
  };

  const visitPanels = Object.fromEntries(
    tabs.map((tab) => [
      tab.id,
      renderVisitPanel(tab.id as (typeof VISIT_SUB_TABS)[number]),
    ]),
  );

  return (
    <DetailLinedTabs
      tabs={tabs}
      active={subTab}
      onChange={(id) => setSubTab(id as "overview" | "history")}
      ariaLabel={tDetail("subTabsAria")}
      layout={layout}
      panels={layout === "stacked" ? visitPanels : undefined}
    >
      {layout === "tabbed" ? renderVisitPanel(subTab) : null}
    </DetailLinedTabs>
  );
}