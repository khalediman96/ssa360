"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type {
  Individual360Record,
  SspApplicationMembership,
} from "@/types/360.types";
import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";
import {
  DetailTableAccordion,
  DetailTableAccordionStack,
} from "@/components/dashboard-360/detail/DetailTableAccordion";
import { OverviewSectionIconCards } from "@/components/dashboard-360/detail/OverviewSectionIconCards";
import { formatIndividualRoleParenLine } from "@/lib/360/membership-role-relationship";
import type { OverviewIconRow } from "@/lib/360/overview-section-icon-grid";
import { pickLocalized } from "@/lib/utils/localized";
import { formatAed } from "@/lib/utils/formatters";
import { maskEmail, maskMobile } from "@/lib/utils/mask-contact";
import { getHouseholdByAppNumber } from "@/data/360.data";
import { ROLE_PERMISSION_MATRIX } from "@/lib/auth/rbac";
import { useDemoSession } from "@/providers/DemoSessionProvider";
const ICON_GRID_CLASS =
  "executive-summary-icon-grid--field-scale";

function formatApplicationVersion(version: string): string {
  const v = version.trim();
  if (!v) return "—";
  return v.replace(/^v/i, "");
}

export function IndividualExecutiveOverviewBrief({
  ind,
  locale,
  summaryGrid,
  onNavigateTab,
}: {
  ind: Individual360Record;
  locale: string;
  summaryGrid: ReactNode;
  onNavigateTab?: (tab: TabId, subTab?: string) => void;
}) {
  const t = useTranslations("detail.individualOverview");
  const active = ind.applications.find((a) => a.isCurrentActive);
  const applicationTitle = active
    ? `${t("currentActiveApplication")} · ${t("versionBadge", {
        version: formatApplicationVersion(active.currentVersion),
      })}`
    : t("currentActiveApplication");

  return (
    <DetailTableAccordionStack className="executive-overview-accordion-stack">
      <DetailTableAccordion title={t("tabExecutiveSummary")}>
        {summaryGrid}
      </DetailTableAccordion>
      <DetailTableAccordion title={applicationTitle}>
        <ActiveApplicationPanel
          ind={ind}
          locale={locale}
          onNavigateTab={onNavigateTab}
        />
      </DetailTableAccordion>
      <DetailTableAccordion title={t("tabProfileContact")}>
        <ProfileContactPanel ind={ind} locale={locale} />
      </DetailTableAccordion>
      <DetailTableAccordion title={t("tabIndividualStatus")}>
        <IndividualStatusPanel ind={ind} locale={locale} />
      </DetailTableAccordion>
      <DetailTableAccordion title={t("tabEmploymentEducation")}>
        <EmploymentEducationPanel ind={ind} locale={locale} />
      </DetailTableAccordion>
    </DetailTableAccordionStack>
  );
}

function ActiveApplicationPanel({
  ind,
  locale,
  onNavigateTab,
}: {
  ind: Individual360Record;
  locale: string;
  onNavigateTab?: (tab: TabId, subTab?: string) => void;
}) {
  const t = useTranslations("detail.individualOverview");
  const tDetail = useTranslations("detail");
  const active = ind.applications.find((a) => a.isCurrentActive);
  const otherCount = ind.applications.filter((a) => !a.isCurrentActive).length;

  if (!active) {
    return <p className="text-sm text-[var(--text-muted)]">—</p>;
  }

  const hh = getHouseholdByAppNumber(active.applicationNumber);
  const memberLine = membershipCountLine(active, hh?.applicationSummary, locale, t);

  const rows: OverviewIconRow[] = [
    { id: "sspApplicationNo", label: t("sspApplicationNo"), value: active.applicationNumber },
    { id: "applicationStatus", label: t("applicationStatus"), value: active.applicationStatus },
    {
      id: "hohName",
      label: t("hohName"),
      value: pickLocalized(active.hohName, locale),
    },
    {
      id: "individualRole",
      label: t("individualRole"),
      value: formatIndividualRoleParenLine(active, locale, {
        roleHead: t("roleHeadShort"),
        roleMember: t("roleMemberShort"),
        roleHeadShort: t("roleHeadShort"),
        roleMemberShort: t("roleMemberShort"),
        relationshipSelf: tDetail("relationshipSelf"),
      }),
    },
    { id: "creationDate", label: t("creationDate"), value: active.creationDate },
  ];
  if (active.approvalDate) {
    rows.push({
      id: "approvalDate",
      label: t("approvalDate"),
      value: active.approvalDate,
    });
  }
  if (active.releaseDate) {
    rows.push({
      id: "releaseDate",
      label: t("releaseDate"),
      value: active.releaseDate,
    });
  }
  rows.push({
    id: "householdMembers",
    label: t("householdMembers"),
    value: memberLine,
  });
  rows.push({
    id: "benefitStatus",
    label: t("benefitStatus"),
    value: active.benefitStatus,
    valueTone: active.benefitStatus === "Active" ? "positive" : undefined,
  });

  return (
    <>
      <OverviewSectionIconCards
        rows={rows}
        ariaLabel={t("currentActiveApplication")}
        className={ICON_GRID_CLASS}
      />
      {otherCount > 0 && onNavigateTab ? (
        <button
          type="button"
          className="executive-detail-reference-link mt-3 text-sm font-semibold"
          onClick={() => onNavigateTab("appHousehold", "membership")}
        >
          {t("viewOtherApplications", { count: otherCount })}
        </button>
      ) : null}
    </>
  );
}

function membershipCountLine(
  active: SspApplicationMembership,
  summary:
    | { eligibleMembers: number; ineligibleMembers: number }
    | undefined,
  locale: string,
  t: ReturnType<typeof useTranslations<"detail.individualOverview">>,
): string {
  const total =
    summary && summary.eligibleMembers + summary.ineligibleMembers > 0
      ? summary.eligibleMembers + summary.ineligibleMembers
      : active.householdMemberCount;
  if (summary && summary.eligibleMembers + summary.ineligibleMembers > 0) {
    return t("householdMembersBreakdown", {
      total,
      eligible: summary.eligibleMembers,
      ineligible: summary.ineligibleMembers,
    });
  }
  return String(total);
}

function ProfileContactPanel({
  ind,
  locale,
}: {
  ind: Individual360Record;
  locale: string;
}) {
  const t = useTranslations("detail.individualOverview");
  const p = ind.profile;

  const rows: OverviewIconRow[] = [
    { id: "dateOfBirth", label: t("dateOfBirth"), value: p.dob },
    { id: "primaryMobile", label: t("primaryMobile"), value: maskMobile(p.primaryMobile) },
    { id: "email", label: t("email"), value: maskEmail(p.email) },
    {
      id: "currentAddress",
      label: t("currentAddress"),
      value: pickLocalized(p.currentAddress, locale),
    },
    {
      id: "emirateRegion",
      label: t("emirateRegion"),
      value: `${pickLocalized(p.emirate, locale)} / ${pickLocalized(p.region, locale)}`,
    },
  ];
  if (p.housingType) {
    rows.push({
      id: "housingType",
      label: t("housingType"),
      value: pickLocalized(p.housingType, locale),
    });
  }
  rows.push({
    id: "preferredContact",
    label: t("preferredContact"),
    value: pickLocalized(p.preferredContactMethod, locale),
  });

  return (
    <OverviewSectionIconCards
      rows={rows}
      ariaLabel={t("profileContact")}
      className={ICON_GRID_CLASS}
    />
  );
}

function IndividualStatusPanel({
  ind,
  locale,
}: {
  ind: Individual360Record;
  locale: string;
}) {
  const t = useTranslations("detail.individualOverview");
  const tRbac = useTranslations("rbac");
  const { role } = useDemoSession();
  if (!role) return null;
  const perms = ROLE_PERMISSION_MATRIX[role];
  const p = ind.profile;
  const health = p.disabilityHealth;
  const yesNo = (value: boolean) => (value ? t("yes") : t("no"));

  const healthValue =
    !perms.canViewHealth || !health
      ? tRbac("restrictedPolicy")
      : pickLocalized(health.healthCondition, locale);

  const rows: OverviewIconRow[] = [
    { id: "deceased", label: t("deceased"), value: yesNo(p.deceased.isDeceased) },
    {
      id: "incapacitated",
      label: t("incapacitated"),
      value: yesNo(p.incapacitated.isIncapacitated),
    },
    {
      id: "personWithDisability",
      label: t("personWithDisability"),
      value: health ? yesNo(health.hasDisability) : yesNo(false),
    },
    {
      id: "healthCondition",
      label: t("healthCondition"),
      value: healthValue,
    },
  ];

  return (
    <OverviewSectionIconCards
      rows={rows}
      ariaLabel={t("individualStatus")}
      className={`${ICON_GRID_CLASS} executive-summary-icon-grid--status-fill`}
    />
  );
}

function EmploymentEducationPanel({
  ind,
  locale,
}: {
  ind: Individual360Record;
  locale: string;
}) {
  const t = useTranslations("detail.individualOverview");
  const ep = ind.empowerment.employmentProfile;
  const edu = ind.empowerment.educationAndSkills;
  if (!ep) {
    return <p className="text-sm text-[var(--text-muted)]">—</p>;
  }

  const employerLine = [
    pickLocalized(ep.employer, locale),
    pickLocalized(ep.jobTitle, locale),
  ]
    .filter((s) => s && s !== "—")
    .join(" · ");

  const skills = edu?.skills
    ?.map((s) => pickLocalized(s, locale))
    .filter(Boolean)
    .join(", ");

  const rows: OverviewIconRow[] = [
    {
      id: "employmentStatus",
      label: t("employmentStatus"),
      value: pickLocalized(ep.status, locale),
    },
    {
      id: "employerJobTitle",
      label: t("employerJobTitle"),
      value: employerLine || "—",
    },
    {
      id: "monthlySalary",
      label: t("monthlySalary"),
      value: formatAed(
        ep.verifiedMonthlySalary > 0
          ? ep.verifiedMonthlySalary
          : ep.declaredMonthlySalary,
      ),
    },
  ];
  if (edu?.highestEducationLevel) {
    rows.push({
      id: "educationLevel",
      label: t("educationLevel"),
      value: pickLocalized(edu.highestEducationLevel, locale),
    });
  }
  if (skills) {
    rows.push({ id: "skills", label: t("skills"), value: skills });
  }

  return (
    <OverviewSectionIconCards
      rows={rows}
      ariaLabel={t("employmentEducation")}
      className={ICON_GRID_CLASS}
    />
  );
}