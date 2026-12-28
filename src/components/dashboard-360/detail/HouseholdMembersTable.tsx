"use client";

import Image from "next/image";
import { ChevronLeft } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { HouseholdMemberRow } from "@/types/360.types";
import { DetailDataTable } from "@/components/dashboard-360/detail/DetailDataTable";
import { MemberTableChip } from "@/components/dashboard-360/detail/MemberTableChip";
import { ComplianceCaseStatusBadge } from "@/components/dashboard-360/detail/ComplianceCaseStatusBadge";
import {
  maskHouseholdMemberEid,
  memberBenefitEligibility,
  householdMemberAvatarInput,
} from "@/lib/360/household-member-display";
import { formatAed } from "@/lib/utils/formatters";
import { pickLocalized } from "@/lib/utils/localized";
import { empowermentMemberStatusLabelI18n } from "@/lib/360/empowerment-display";
import {
  memberAvatarSrc,
  memberNationalityDisplay,
} from "@/lib/orbit/member-avatar";

export function HouseholdMembersTable({
  members,
  canViewIncome,
}: {
  members: HouseholdMemberRow[];
  canViewIncome: boolean;
}) {
  const locale = useLocale();
  const t = useTranslations("detail.membersTable");
  const tOrbit = useTranslations("orbit");
  const tTabs = useTranslations("tabs");

  const cellSticky = "executive-detail-table__cell--member-sticky";
  const cellMin = "executive-detail-table__cell--member-min";
  const cellEid = "executive-detail-table__cell--member-eid";
  const cellChip = "executive-detail-table__cell--member-chip";
  const cellNumeric = "executive-detail-table__cell--member-numeric";
  const cellAction = "executive-detail-table__cell--member-action";
  const cellAge = "executive-detail-table__cell--member-age";
  const cellNationality = "executive-detail-table__cell--member-nationality";
  const cellEducation = "executive-detail-table__cell--member-education";

  return (
    <DetailDataTable
      horizontalOverflow="chevron"
      horizontalScrollStepPx={280}
      pageSize={5}
      pagination
      tableClassName="executive-detail-table--member-rollup"
      columns={[
        {
          key: "name",
          header: t("familyMember"),
          className: cellSticky,
          render: (m) => (
            <span className="executive-detail-table__member-name">
              <Image
                className="executive-detail-table__member-avatar"
                src={memberAvatarSrc(householdMemberAvatarInput(m))}
                alt=""
                width={36}
                height={36}
              />
              <span className="font-semibold text-[var(--text-primary)]">
                {pickLocalized(m.name, locale)}
              </span>
            </span>
          ),
        },
        {
          key: "age",
          header: t("age"),
          className: cellAge,
          render: (m) => (
            <span className="tabular-nums text-[var(--text-secondary)]">
              {tOrbit("stripAgeYears", { age: m.age })}
            </span>
          ),
        },
        {
          key: "nationality",
          header: t("nationality"),
          className: cellNationality,
          render: (m) =>
            memberNationalityDisplay(
              m.nationality,
              locale,
              tOrbit("stripNationalityUae"),
            ),
        },
        {
          key: "eid",
          header: t("emiratesId"),
          className: cellEid,
          render: (m) => (
            <span className="tabular-nums text-[var(--text-secondary)]">
              {maskHouseholdMemberEid(m.eid)}
            </span>
          ),
        },
        {
          key: "rel",
          header: t("relationship"),
          className: cellMin,
          render: (m) => pickLocalized(m.relationshipToHoh, locale),
        },
        {
          key: "education",
          header: t("educationLevel"),
          className: cellEducation,
          render: (m) => (
            <span className="text-[var(--text-secondary)]">
              {memberEducationCell(m, locale)}
            </span>
          ),
        },
        {
          key: "membership",
          header: t("membershipStatus"),
          className: cellChip,
          render: (m) => (
            <MemberTableChip tone={m.status === "Active" ? "positive" : "neutral"}>
              {m.status === "Active"
                ? t("membershipActive")
                : m.status === "Deceased"
                  ? t("membershipDeceased")
                  : t("membershipInactive")}
            </MemberTableChip>
          ),
        },
        {
          key: "status",
          header: t("status"),
          className: cellChip,
          render: (m) => {
            const eligible = memberBenefitEligibility(m) === "Eligible";
            return (
              <MemberTableChip tone={eligible ? "positive" : "negative"}>
                {eligible ? t("eligible") : t("ineligible")}
              </MemberTableChip>
            );
          },
        },
        {
          key: "income",
          header: tTabs("memberIncome"),
          className: cellNumeric,
          render: (m) =>
            canViewIncome ? formatAed(m.monthlyIncome) : "—",
        },
        {
          key: "benefit",
          header: t("benefit"),
          className: cellNumeric,
          render: (m) => formatAed(m.attributedBenefit),
        },
        {
          key: "emp",
          header: t("empowerment"),
          className: `${cellChip} executive-detail-table__cell--member-empowerment`,
          render: (m) => (
            <MemberTableChip tone={empowermentTone(m.empowermentStatus)}>
              {empowermentLabel(m.empowermentStatus, t)}
            </MemberTableChip>
          ),
        },
        {
          key: "cmp",
          header: t("compliance"),
          className: cellChip,
          render: (m) =>
            m.complianceFlag === "Clear" ? (
              <MemberTableChip tone="positive">{t("clear")}</MemberTableChip>
            ) : m.complianceCaseStatus ? (
              <ComplianceCaseStatusBadge status={m.complianceCaseStatus} />
            ) : (
              <MemberTableChip tone="negative">{t("case")}</MemberTableChip>
            ),
        },
        {
          key: "action",
          header: "",
          className: cellAction,
          render: (m) => (
            <Link
              href={`/executive-360?mode=eid&eid=${encodeURIComponent(m.eid)}`}
              className="inline-flex items-center gap-0.5 text-sm font-semibold text-[var(--ssa-primary)] underline-offset-2 hover:underline"
            >
              {t("open360")}
              <ChevronLeft
                className="size-4 shrink-0 ltr:rotate-180"
                aria-hidden
              />
            </Link>
          ),
        },
      ]}
      rows={members}
      getRowKey={(m) => m.eid}
    />
  );
}

function memberEducationCell(
  m: HouseholdMemberRow,
  locale: string,
): string {
  const primary =
    locale === "ar" ? m.educationLevel.ar : m.educationLevel.en;
  const secondary =
    locale === "ar" ? m.educationLevel.en : m.educationLevel.ar;
  return (primary?.trim() || secondary?.trim() || "").trim();
}

function empowermentTone(
  status: HouseholdMemberRow["empowermentStatus"],
): "positive" | "negative" | "neutral" {
  if (status === "Activatable") return "positive";
  if (status === "Non-Activatable") return "neutral";
  return "neutral";
}

function empowermentLabel(
  status: HouseholdMemberRow["empowermentStatus"],
  t: ReturnType<typeof useTranslations<"detail.membersTable">>,
): string {
  return empowermentMemberStatusLabelI18n(status, t);
}