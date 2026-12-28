"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type {
  HomeVisitRecord,
  HomeVisitStatus,
  HousingVerification,
  VisitSlaStatus,
} from "@/types/360.types";
import type { HomeVisitRollupContext } from "@/lib/360/detail-selectors";
import { formatCocDisplayDate } from "@/lib/coc/coc-display";
import {
  displayVisitId,
  housingVerificationClass,
  resolveActualVisitDate,
  visitSlaClass,
  visitStatusClass,
} from "@/lib/360/home-visit-display";
import { resolveVisitSlaStatus } from "@/lib/360/home-visit-sla";
import { pickLocalized } from "@/lib/utils/localized";
import { cn } from "@/lib/utils/cn";
import { HomeVisitEvidencePanel } from "@/components/dashboard-360/detail/HomeVisitEvidencePanel";
import { DetailEmptyState } from "@/components/ui/EmptyState";
import { DetailAttentionDot } from "@/components/dashboard-360/detail/DetailAttentionDot";
import type { DetailAttentionTone } from "@/lib/360/detail-attention";
import { homeVisitSectionAttention } from "@/lib/360/detail-attention";

function DetailSection({
  label,
  children,
  className,
  attentionTone,
}: {
  label: string;
  children: ReactNode;
  className?: string;
  attentionTone?: DetailAttentionTone;
}) {
  return (
    <section className={cn("executive-coc-detail__section", className)}>
      <h4 className="executive-coc-detail__section-label">
        <span className="executive-coc-detail__section-label-row">
          {attentionTone ? <DetailAttentionDot tone={attentionTone} /> : null}
          <span>{label}</span>
        </span>
      </h4>
      <div className="executive-coc-detail__section-body">{children}</div>
    </section>
  );
}

function KvGrid({ children }: { children: ReactNode }) {
  return <dl className="executive-visit-detail__kv">{children}</dl>;
}

function KvRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="executive-visit-detail__kv-row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function visitStatusLabel(
  status: HomeVisitStatus,
  t: ReturnType<typeof useTranslations<"detail.homeVisits">>,
): string {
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

function slaLabel(
  sla: VisitSlaStatus,
  t: ReturnType<typeof useTranslations<"detail.homeVisits">>,
): string {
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

function housingLabel(
  value: HousingVerification,
  t: ReturnType<typeof useTranslations<"detail.homeVisits">>,
): string {
  switch (value) {
    case "Verified":
      return t("housingVerified");
    case "DiscrepancyFound":
      return t("housingDiscrepancy");
    case "FurtherReviewNeeded":
      return t("housingReview");
    default:
      return value;
  }
}

export function HomeVisitDetailPanel({
  visit,
  context,
  locale,
  canViewEvidence,
}: {
  visit: HomeVisitRecord | undefined;
  context: HomeVisitRollupContext;
  locale: string;
  canViewEvidence: boolean;
}) {
  const t = useTranslations("detail.homeVisits");

  const tEmpty = useTranslations("detail.empty");

  if (!visit) {
    return (
      <DetailEmptyState message={tEmpty("selectFromList")} icon="default" />
    );
  }

  const sla = resolveVisitSlaStatus(visit);
  const actualDate = resolveActualVisitDate(visit);
  const evidence = visit.evidence ?? [];
  const sectionAttention = homeVisitSectionAttention(visit);
  return (
    <div className="executive-coc-detail executive-visit-detail">
      <header className="executive-coc-detail__header">
        <h3 className="executive-coc-detail__title">{displayVisitId(visit)}</h3>
        <span
          className={cn(
            "executive-coc-status executive-visit-status",
            visitStatusClass(visit.status),
          )}
        >
          {visitStatusLabel(visit.status, t)}
        </span>
      </header>

      <div className="executive-coc-detail__canvas executive-visit-detail__canvas">
        <div className="executive-visit-detail__section-grid">
        <DetailSection
          className="executive-visit-detail__section-cell"
          label={t("sectionOverview")}
          attentionTone={sectionAttention.overview}
        >
          <KvGrid>
            <KvRow label={t("visitId")} value={displayVisitId(visit)} />
            <KvRow label={t("caseId")} value={visit.caseId ?? "—"} />
            <KvRow
              label={t("applicationNumber")}
              value={context.applicationNumber}
            />
            <KvRow
              label={t("householdName")}
              value={pickLocalized(context.householdName, locale)}
            />
            <KvRow
              label={t("visitType")}
              value={pickLocalized(visit.visitType, locale)}
            />
            <KvRow
              label={t("visitStatus")}
              value={
                <span
                  className={cn(
                    "executive-coc-status executive-visit-status",
                    visitStatusClass(visit.status),
                  )}
                >
                  {visitStatusLabel(visit.status, t)}
                </span>
              }
            />
          </KvGrid>
        </DetailSection>

        <DetailSection
          className="executive-visit-detail__section-cell"
          label={t("sectionSchedule")}
          attentionTone={sectionAttention.schedule}
        >
          <KvGrid>
            <KvRow
              label={t("procedureAddedDate")}
              value={
                visit.procedureAddedDate
                  ? formatCocDisplayDate(visit.procedureAddedDate, locale)
                  : "—"
              }
            />
            <KvRow
              label={t("scheduledDate")}
              value={formatCocDisplayDate(visit.visitDate, locale)}
            />
            <KvRow label={t("scheduledTime")} value={visit.scheduledTime ?? "—"} />
            <KvRow
              label={t("actualVisitDate")}
              value={
                actualDate
                  ? formatCocDisplayDate(actualDate, locale)
                  : "—"
              }
            />
            <KvRow
              label={t("slaPolicy")}
              value={
                sla === "NotApplicable" ? (
                  t("slaNotApplicable")
                ) : (
                  <span
                    className={cn(
                      "executive-visit-sla",
                      visitSlaClass(sla),
                    )}
                  >
                    {slaLabel(sla, t)}
                  </span>
                )
              }
            />
          </KvGrid>
        </DetailSection>

        <DetailSection
          className="executive-visit-detail__section-cell"
          label={t("sectionOfficer")}
          attentionTone={sectionAttention.officer}
        >
          <KvGrid>
            <KvRow
              label={t("assignedOfficer")}
              value={pickLocalized(visit.visitors, locale)}
            />
            <KvRow
              label={t("address")}
              value={
                visit.address
                  ? pickLocalized(visit.address, locale)
                  : "—"
              }
            />
            <KvRow
              label={t("emirate")}
              value={
                visit.emirate ? pickLocalized(visit.emirate, locale) : "—"
              }
            />
            <KvRow
              label={t("region")}
              value={visit.region ? pickLocalized(visit.region, locale) : "—"}
            />
            {visit.addressMatchesProfile !== undefined ? (
              <KvRow
                label={t("addressCheck")}
                value={
                  visit.addressMatchesProfile
                    ? t("addressMatchYes")
                    : t("addressMatchNo")
                }
              />
            ) : null}
          </KvGrid>
        </DetailSection>

        <DetailSection
          className="executive-visit-detail__section-cell"
          label={t("sectionFindings")}
          attentionTone={sectionAttention.findings}
        >
          <KvGrid>
            <KvRow
              label={t("fieldNotes")}
              value={
                visit.summary
                  ? pickLocalized(visit.summary, locale)
                  : "—"
              }
            />
            <KvRow
              label={t("housingVerification")}
              value={
                visit.housingVerification ? (
                  <span
                    className={cn(
                      "executive-visit-housing",
                      housingVerificationClass(visit.housingVerification),
                    )}
                  >
                    {housingLabel(visit.housingVerification, t)}
                  </span>
                ) : (
                  "—"
                )
              }
            />
            <KvRow
              label={t("discrepancies")}
              value={
                visit.discrepancies?.length ? (
                  <ul className="executive-visit-detail__list">
                    {visit.discrepancies.map((d, i) => (
                      <li key={i}>{pickLocalized(d.description, locale)}</li>
                    ))}
                  </ul>
                ) : (
                  t("noDiscrepancies")
                )
              }
            />
            <KvRow
              label={t("recommendedAction")}
              value={
                visit.recommendedAction
                  ? pickLocalized(visit.recommendedAction, locale)
                  : visit.recommendation
                    ? pickLocalized(visit.recommendation, locale)
                    : "—"
              }
            />
            <KvRow
              label={t("eligibilityImpact")}
              value={
                visit.eligibilityImpact
                  ? pickLocalized(visit.eligibilityImpact, locale)
                  : "—"
              }
            />
          </KvGrid>
        </DetailSection>
        </div>

        <DetailSection
          className="executive-visit-detail__section-full"
          label={t("sectionEvidence")}
          attentionTone={sectionAttention.evidence}
        >
          <HomeVisitEvidencePanel
            items={evidence}
            locale={locale}
            canView={canViewEvidence}
          />
        </DetailSection>
      </div>
    </div>
  );
}