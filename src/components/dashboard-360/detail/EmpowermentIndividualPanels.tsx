"use client";

import { useMemo, useState, type ReactNode } from "react";
import { EmpowermentSlaRagMeter } from "@/components/dashboard-360/detail/EmpowermentSlaRagMeter";
import {
  buildEmpowermentSlaRagView,
  empowermentSlaZoneDisplayLabel,
} from "@/lib/360/empowerment-sla-rag";
import { useTranslations } from "next-intl";
import type {
  EmpowermentOffer,
  Individual360Record,
  LocalizedText,
} from "@/types/360.types";
import { DetailDataTable } from "@/components/dashboard-360/detail/DetailDataTable";
import { DetailFieldGroupCard } from "@/components/dashboard-360/detail/DetailFieldGroupCard";
import { SummaryStatTiles } from "@/components/dashboard-360/detail/SummaryStatTiles";
import { Badge } from "@/components/ui/Badge";
import { DataProvenanceTag } from "@/components/ui/DataProvenanceTag";
import {
  empowermentOfferResponseLabel,
  empowermentOfferResponseTone,
  empowermentSlaZoneMessage,
  empowermentSlaZoneTone,
  jobOfferMatchesResponseFilter,
  pepStatusTone,
  localizeProgramName,
  programRegistrationStatusLabel,
  type JobOfferResponseFilter,
  empowermentMemberStatusLabelI18n,
} from "@/lib/360/empowerment-display";
import { formatAed } from "@/lib/utils/formatters";
import { maskEmail, maskMobile } from "@/lib/utils/mask-contact";
import { cn } from "@/lib/utils/cn";
import {
  APPLICATION_MEMBERSHIP_ILLUSTRATION_SRC,
  OFFICE_EMPLOYED_ACCEPTED_ILLUSTRATION_SRC,
  OFFICE_EMPLOYED_NOTSUITABLE_ILLUSTRATION_SRC,
  OFFICE_EMPLOYED_NOREPLY_ILLUSTRATION_SRC,
  OFFICE_EMPLOYED_REJECTED_ILLUSTRATION_SRC,
  EDUCATION_AND_SKILLS_ILLUSTRATION_SRC,
  NAFIS_MAWAHEB_JOB_ILLUSTRATION_SRC,
  PEP_ILLUSTRATION_SRC,
  EMPOWERMENT_SLA_ILLUSTRATION_SRC,
  EMPOWERMENT_STATUS_ILLUSTRATION_SRC,
  executiveSummaryIllustrationSrc,
} from "@/lib/360/executive-summary-illustrations";
import { pickLocalized } from "@/lib/utils/localized";
import {
  HOUSEHOLD_AVATAR_SRC,
  memberAvatarSrcFromProfile,
} from "@/lib/orbit/member-avatar";

function yesNo(value: boolean, locale: string) {
  if (value) return locale === "ar" ? "نعم" : "Yes";
  return locale === "ar" ? "لا" : "No";
}

const KV_DASH = "—";

function localizedOrDash(
  text: LocalizedText | undefined,
  locale: string,
): string {
  return text ? pickLocalized(text, locale) : KV_DASH;
}

function stringOrDash(value: string | undefined): string {
  return value?.trim() ? value : KV_DASH;
}

function jobOfferRowIllustrationSrc(
  response: EmpowermentOffer["response"],
): string | null {
  if (response === "Accepted") return OFFICE_EMPLOYED_ACCEPTED_ILLUSTRATION_SRC;
  if (response === "Rejected") return OFFICE_EMPLOYED_REJECTED_ILLUSTRATION_SRC;
  if (response === "Unsuitable") return OFFICE_EMPLOYED_NOTSUITABLE_ILLUSTRATION_SRC;
  if (response === "No Response") return OFFICE_EMPLOYED_NOREPLY_ILLUSTRATION_SRC;
  return null;
}

function ActivationSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="executive-activation-section"
      aria-labelledby={`${id}-heading`}
    >
      <h3 id={`${id}-heading`} className="executive-activation-section__title">
        {title}
      </h3>
      {children}
    </section>
  );
}

/** Single activation tab: status, programs, profile, employment, education, opportunities. */
export function EmpowermentActivationPanel({
  ind,
  locale,
  tDetail,
  provenanceLabel,
}: {
  ind: Individual360Record;
  locale: string;
  provenanceLabel: string;
  tDetail: ReturnType<typeof import("next-intl").useTranslations<"detail">>;
}) {
  const e = ind.empowerment;
  const tMembers = useTranslations("detail.membersTable");
  const tPanels = useTranslations("detail.empowermentPanels");
  const sla = e.activatableDaysWithoutRegistration;
  const contract = e.contractDeclaration;
  const slaRag = useMemo(
    () => buildEmpowermentSlaRagView(e.activatableStatus, sla),
    [e.activatableStatus, sla],
  );
  const slaZoneLabel = empowermentSlaZoneDisplayLabel(slaRag.zone, locale);

  return (
  <>
      <div className="executive-activation-kpis">
        <SummaryStatTiles
          fullWidth
          items={[
          {
            label: tDetail("empowermentTrack"),
            value: pickLocalized(e.activationStatus, locale),
            iconKey: "empowermentStatus",
          },
          {
            label: tPanels("empowermentStatusTitle"),
            value: pickLocalized(e.currentEmpowermentStatus, locale),
            illustrationSrc: EMPOWERMENT_STATUS_ILLUSTRATION_SRC,
          },
          {
            label: tDetail("empowermentSlaRag"),
            value: slaRag.applicable
              ? `${slaZoneLabel} · ${slaRag.days}d`
              : tPanels("slaNotApplicable"),
            valueContent: (
              <EmpowermentSlaRagMeter
                rag={slaRag}
                locale={locale}
                notApplicableLabel={tPanels("slaNotApplicable")}
                exceededLabel={(over) =>
                  tPanels("slaExceededOver", { days: over })
                }
              />
            ),
            illustrationSrc: EMPOWERMENT_SLA_ILLUSTRATION_SRC,
          },
        ]}
        />
      </div>

      <ActivationSection
        id="detail-subtab-panel-overview"
        title={tDetail("subTabs.empowermentOverview")}
      >
        <div className="executive-detail-field-group-grid">
          <DetailFieldGroupCard
            title={tPanels("empowermentStatusTitle")}
            illustrationSrc={EMPOWERMENT_STATUS_ILLUSTRATION_SRC}
            items={[
              {
                label: tDetail("membersTable.activatable"),
                value: (
                  <Badge
                    tone={
                      e.activatableStatus === "Activatable"
                        ? "success"
                        : "neutral"
                    }
                  >
                    {empowermentMemberStatusLabelI18n(e.activatableStatus, tMembers)}
                  </Badge>
                ),
              },
              {
                label: tPanels("operationalStatus"),
                value: pickLocalized(e.currentEmpowermentStatus, locale),
              },
              ...(e.nonActivationReason
                ? [
                    {
                      label: tDetail("nonActivationReason"),
                      value: pickLocalized(e.nonActivationReason, locale),
                    },
                  ]
                : []),
              ...(e.activationDate
                ? [
                    {
                      label: tDetail("activationDate"),
                      value: tPanels("activatedOn", { date: e.activationDate }),
                    },
                  ]
                : []),
              {
                label: locale === "ar" ? "المصدر" : "Source",
                value: tPanels("sourceSsaEmpowerment"),
              },
            ]}
          />
          <DetailFieldGroupCard
            title="PEP"
            illustrationSrc={PEP_ILLUSTRATION_SRC}
            items={[
              {
                label: locale === "ar" ? "الحالة" : "Status",
                value: (
                  <Badge tone={pepStatusTone(e.pep.status)}>{e.pep.status}</Badge>
                ),
              },
              ...(e.pep.currentStage
                ? [
                    {
                      label: locale === "ar" ? "المرحلة" : "Stage",
                      value: pickLocalized(e.pep.currentStage, locale),
                    },
                  ]
                : []),
              ...(e.pep.creationDate
                ? [
                    {
                      label: locale === "ar" ? "الإنشاء" : "Created",
                      value: tPanels("pepCreated", { date: e.pep.creationDate }),
                    },
                  ]
                : []),
              ...(e.pep.completionDate
                ? [
                    {
                      label: locale === "ar" ? "الاكتمال" : "Completed",
                      value: tPanels("pepCompleted", {
                        date: e.pep.completionDate,
                      }),
                    },
                  ]
                : []),
              {
                label: locale === "ar" ? "المصدر" : "Source",
                value: tPanels("sourceSsaEmpowerment"),
              },
            ]}
          />
          <DetailFieldGroupCard
            title={tPanels("contractDeclaration")}
            illustrationSrc={APPLICATION_MEMBERSHIP_ILLUSTRATION_SRC}
            items={[
              {
                label: locale === "ar" ? "الإقرار" : "Declaration",
                value: (
                  <Badge tone="success">{contract.declarationStatus}</Badge>
                ),
              },
              {
                label: locale === "ar" ? "التواريخ" : "Dates",
                value:
                  contract.signingDate && contract.expiryDate
                    ? tPanels("signedExpires", {
                        signed: contract.signingDate,
                        expires: contract.expiryDate,
                      })
                    : (contract.signingDate ?? "—"),
              },
              {
                label: locale === "ar" ? "العقد" : "Contract",
                value: pickLocalized(contract.contractStatus, locale),
              },
              {
                label: locale === "ar" ? "المصدر" : "Source",
                value: tPanels("sourceSsaEmpowerment"),
              },
            ]}
          />
          <DetailFieldGroupCard
            title={tPanels("daysActivatableTitle")}
            illustrationSrc={EMPOWERMENT_SLA_ILLUSTRATION_SRC}
            items={[
              {
                label: locale === "ar" ? "الأيام" : "Days",
                value: slaRag.applicable ? (
                  <span className="tabular-nums font-medium">{slaRag.days}</span>
                ) : (
                  tPanels("slaNotApplicable")
                ),
              },
              {
                label: "RAG",
                value: slaRag.applicable ? (
                  <div className="empowerment-sla-rag-detail">
                    <Badge tone={empowermentSlaZoneTone(slaRag.zone)}>
                      {slaZoneLabel}
                    </Badge>
                    <EmpowermentSlaRagMeter
                      rag={slaRag}
                      locale={locale}
                      className="empowerment-sla-rag--inline"
                      showValueLine={false}
                      notApplicableLabel={tPanels("slaNotApplicable")}
                      exceededLabel={(over) =>
                        tPanels("slaExceededOver", { days: over })
                      }
                    />
                  </div>
                ) : (
                  tPanels("slaNotApplicable")
                ),
              },
              {
                label: locale === "ar" ? "القاعدة" : "Rule",
                value: slaRag.applicable
                  ? empowermentSlaZoneMessage(
                      slaRag.zone,
                      sla.ruleThresholdDays,
                      tPanels,
                    )
                  : tPanels("slaNotApplicable"),
              },
            ]}
          />
        </div>
      </ActivationSection>

      <ActivationSection
        id="detail-subtab-panel-nafis"
        title={tDetail("subTabs.nafisAndMawaheb")}
      >
        <EmpowermentNafisPanel
          ind={ind}
          locale={locale}
          provenanceLabel={provenanceLabel}
        />
      </ActivationSection>

      <ActivationSection
        id="detail-subtab-panel-profile"
        title={tDetail("subTabs.profile")}
      >
        <EmpowermentProfilePanel ind={ind} locale={locale} />
      </ActivationSection>

      <ActivationSection
        id="detail-subtab-panel-employment"
        title={tDetail("subTabs.employmentProfile")}
      >
        <EmpowermentEmploymentPanel
          ind={ind}
          locale={locale}
          provenanceLabel={provenanceLabel}
        />
      </ActivationSection>

      <ActivationSection
        id="detail-subtab-panel-education"
        title={tDetail("subTabs.educationSkills")}
      >
        <EmpowermentEducationPanel ind={ind} locale={locale} />
      </ActivationSection>

      <ActivationSection
        id="detail-subtab-panel-offers"
        title={tDetail("subTabs.jobOffers")}
      >
        <EmpowermentJobOffersPanel ind={ind} locale={locale} />
      </ActivationSection>
    </>
  );
}

export function EmpowermentProfilePanel({
  ind,
  locale,
}: {
  ind: Individual360Record;
  locale: string;
}) {
  const p = ind.profile;

  return (
    <>
      <div className="executive-detail-field-group-grid">
        <DetailFieldGroupCard
          title={locale === "ar" ? "الهوية" : "Identity"}
          illustrationSrc={memberAvatarSrcFromProfile(p)}
          illustrationClassName="executive-detail-field-group__illus--member-avatar"
          items={[
            {
              label: locale === "ar" ? "الهوية" : "Emirates ID",
              value: p.eid,
            },
            {
              label: locale === "ar" ? "تاريخ الميلاد" : "Date of birth",
              value: p.dob,
            },
            {
              label: locale === "ar" ? "الجنس" : "Gender",
              value: pickLocalized(p.gender, locale),
            },
            {
              label: locale === "ar" ? "الجنسية" : "Nationality",
              value: pickLocalized(p.nationality, locale),
            },
            {
              label: locale === "ar" ? "الحالة الاجتماعية" : "Marital status",
              value: pickLocalized(p.maritalStatus, locale),
            },
          ]}
        />
        <DetailFieldGroupCard
          title={locale === "ar" ? "التواصل" : "Contact"}
          illustrationSrc={executiveSummaryIllustrationSrc("name")}
          items={[
            {
              label: locale === "ar" ? "الجوال" : "Mobile",
              value: maskMobile(p.primaryMobile),
            },
            {
              label: locale === "ar" ? "البريد" : "Email",
              value: (
                <a
                  href={`mailto:${p.email}`}
                  className="executive-detail-kv-breakable"
                >
                  {maskEmail(p.email)}
                </a>
              ),
            },
            {
              label:
                locale === "ar"
                  ? "طريقة التواصل المفضلة"
                  : "Preferred contact",
              value: pickLocalized(p.preferredContactMethod, locale),
            },
          ]}
        />
        <DetailFieldGroupCard
          title={locale === "ar" ? "العنوان" : "Address"}
          illustrationSrc={HOUSEHOLD_AVATAR_SRC}
          items={[
            {
              label: locale === "ar" ? "العنوان" : "Address",
              value: pickLocalized(p.currentAddress, locale),
            },
            {
              label: locale === "ar" ? "الإمارة / المنطقة" : "Emirate / region",
              value: `${pickLocalized(p.emirate, locale)} · ${pickLocalized(p.region, locale)}`,
            },
            ...(p.housingType
              ? [
                  {
                    label: locale === "ar" ? "نوع السكن" : "Housing type",
                    value: pickLocalized(p.housingType, locale),
                  },
                ]
              : []),
            ...(p.deceased.isDeceased
              ? [
                  {
                    label: locale === "ar" ? "متوفى" : "Deceased",
                    value: p.deceased.dateOfDeath ?? "—",
                  },
                ]
              : []),
            ...(p.incapacitated.isIncapacitated
              ? [
                  {
                    label:
                      locale === "ar" ? "غير مؤهل قانونياً" : "Incapacitated",
                    value: p.incapacitated.statusDate ?? "—",
                  },
                ]
              : []),
          ]}
        />
      </div>
    </>
  );
}

const JOB_OFFER_RESPONSE_FILTERS: JobOfferResponseFilter[] = [
  "all",
  "Accepted",
  "Rejected",
  "No Response",
  "Unsuitable",
];

export function EmpowermentJobOffersPanel({
  ind,
  locale,
}: {
  ind: Individual360Record;
  locale: string;
}) {
  const tOffers = useTranslations("detail.empowermentJobOffers");
  const [responseFilter, setResponseFilter] =
    useState<JobOfferResponseFilter>("all");
  const e = ind.empowerment;
  const summary = e.offersSummary;

  const responseFilters = useMemo(
    () =>
      JOB_OFFER_RESPONSE_FILTERS.map((id) => ({
        id,
        label:
          id === "all"
            ? tOffers("filterAll")
            : empowermentOfferResponseLabel(id, locale),
      })),
    [locale, tOffers],
  );

  const filteredOffers = useMemo(
    () =>
      summary.items.filter((o) =>
        jobOfferMatchesResponseFilter(o.response, responseFilter),
      ),
    [responseFilter, summary.items],
  );

  return (
    <>
      <div className="executive-activation-kpis executive-empowerment-offers-kpis">
        <SummaryStatTiles
          fullWidth
          items={[
            {
              label: locale === "ar" ? "مُسندة" : "Assigned",
              value: String(summary.assigned),
              illustrationSrc: NAFIS_MAWAHEB_JOB_ILLUSTRATION_SRC,
            },
            {
              label: locale === "ar" ? "مقبولة" : "Accepted",
              value: String(summary.accepted),
              illustrationSrc: OFFICE_EMPLOYED_ACCEPTED_ILLUSTRATION_SRC,
            },
            {
              label: locale === "ar" ? "مرفوضة" : "Rejected",
              value: String(summary.rejected),
              illustrationSrc: OFFICE_EMPLOYED_REJECTED_ILLUSTRATION_SRC,
            },
            {
              label: empowermentOfferResponseLabel("Unsuitable", locale),
              value: String(summary.unsuitable),
              illustrationSrc: OFFICE_EMPLOYED_NOTSUITABLE_ILLUSTRATION_SRC,
            },
            {
              label: locale === "ar" ? "لا رد" : "No response",
              value: String(summary.noResponse),
              illustrationSrc: OFFICE_EMPLOYED_NOREPLY_ILLUSTRATION_SRC,
            },
          ]}
        />
      </div>
      <div className="executive-empowerment-offers__response-filter">
        <div
          className="executive-coc-segmented"
          role="tablist"
          aria-label={tOffers("filterAria")}
        >
          {responseFilters.map((f, index) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={responseFilter === f.id}
              className={cn(
                "executive-coc-segmented__btn",
                responseFilter === f.id && "is-active",
                index === 0 && "is-first",
                index === responseFilters.length - 1 && "is-last",
              )}
              onClick={() => setResponseFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <DetailDataTable
        columns={[
          {
            key: "title",
            header: tOffers("opportunityColumn"),
            render: (o) => {
              const rowIcon = jobOfferRowIllustrationSrc(o.response);
              return (
                <span className="inline-flex items-center gap-2">
                  {rowIcon ? (
                    // eslint-disable-next-line @next/next/no-img-element -- kit SVG
                    <img
                      src={rowIcon}
                      alt=""
                      width={22}
                      height={22}
                      className="shrink-0 object-contain"
                      decoding="async"
                    />
                  ) : null}
                  <span>{pickLocalized(o.offerTitle, locale)}</span>
                </span>
              );
            },
          },
          {
            key: "org",
            header: locale === "ar" ? "الجهة" : "Organization",
            render: (o) => pickLocalized(o.organization, locale),
          },
          {
            key: "resp",
            header: locale === "ar" ? "الرد" : "Response",
            render: (o) => (
              <Badge tone={empowermentOfferResponseTone(o.response)}>
                {empowermentOfferResponseLabel(o.response, locale)}
              </Badge>
            ),
          },
          {
            key: "status",
            header: locale === "ar" ? "الحالة" : "Status",
            render: (o) => (
              <Badge tone="neutral">
                {pickLocalized(o.currentStatus, locale)}
              </Badge>
            ),
          },
          {
            key: "date",
            header: locale === "ar" ? "تاريخ الإسناد" : "Assigned",
            render: (o) => o.assignedDate,
          },
        ]}
        rows={filteredOffers}
        getRowKey={(o) => o.offerId}
        emptyMessage={
          summary.items.length > 0 && filteredOffers.length === 0
            ? tOffers("filterEmpty")
            : undefined
        }
      />
    </>
  );
}

export function EmpowermentNafisPanel({
  ind,
  locale,
  provenanceLabel,
}: {
  ind: Individual360Record;
  locale: string;
  provenanceLabel: string;
}) {
  const e = ind.empowerment;
  const tPanels = useTranslations("detail.empowermentPanels");
  const tPrograms = useTranslations("programs");

  return (
    <>
      <div className="executive-detail-field-group-grid">
        <DetailFieldGroupCard
          title={tPrograms("nafis")}
          illustrationSrc={executiveSummaryIllustrationSrc("nafisRegistration")}
          items={[
            {
              label: locale === "ar" ? "الحالة" : "Status",
              value: (
                <Badge tone={e.nafis.registered ? "success" : "neutral"}>
                  {programRegistrationStatusLabel(e.nafis.registered, locale)}
                </Badge>
              ),
            },
            {
              label: locale === "ar" ? "التسجيل" : "Registered since",
              value: stringOrDash(e.nafis.registrationDate),
            },
            {
              label: locale === "ar" ? "التوظيف" : "Employment",
              value: pickLocalized(e.nafis.employmentStatus, locale),
            },
            {
              label: locale === "ar" ? "جهة العمل" : "Employer",
              value: localizedOrDash(e.nafis.employer, locale),
            },
            {
              label: locale === "ar" ? "بداية العمل" : "Start date",
              value: stringOrDash(e.nafis.employmentStartDate),
            },
            {
              label: locale === "ar" ? "الدخل الشهري" : "Monthly income",
              value:
                e.nafis.employmentIncome != null
                  ? formatAed(e.nafis.employmentIncome)
                  : KV_DASH,
            },
            {
              label: locale === "ar" ? "المصدر" : "Source",
              value: tPanels("sourceVerified", {
                system: localizeProgramName(
                  e.nafis.provenance.sourceSystem,
                  locale,
                ),
                at: e.nafis.provenance.lastVerifiedAt,
              }),
            },
          ]}
        />
        <DetailFieldGroupCard
          title={tPrograms("mawaheb")}
          illustrationSrc={executiveSummaryIllustrationSrc("mawahebRegistration")}
          items={[
            {
              label: locale === "ar" ? "الحالة" : "Status",
              value: (
                <Badge tone={e.mawaheb.registered ? "success" : "neutral"}>
                  {programRegistrationStatusLabel(
                    e.mawaheb.registered,
                    locale,
                  )}
                </Badge>
              ),
            },
            {
              label: locale === "ar" ? "التسجيل" : "Registered since",
              value: stringOrDash(e.mawaheb.registrationDate),
            },
            {
              label: locale === "ar" ? "البرنامج" : "Program",
              value: localizedOrDash(e.mawaheb.currentProgram, locale),
            },
            {
              label: locale === "ar" ? "آخر تحديث" : "Last update",
              value: stringOrDash(e.mawaheb.lastStatusUpdate),
            },
            {
              label: locale === "ar" ? "المصدر" : "Source",
              value: tPanels("sourceChecked", {
                system: localizeProgramName(
                  e.mawaheb.provenance.sourceSystem,
                  locale,
                ),
                at:
                  e.mawaheb.provenance.lastVerifiedAt ??
                  e.mawaheb.lastStatusUpdate ??
                  "—",
              }),
            },
          ]}
        />
      </div>
    </>
  );
}

export function EmpowermentEmploymentPanel({
  ind,
  locale,
  provenanceLabel,
}: {
  ind: Individual360Record;
  locale: string;
  provenanceLabel: string;
}) {
  const ep = ind.empowerment.employmentProfile;
  const tPanels = useTranslations("detail.empowermentPanels");

  return (
    <div className="executive-detail-field-group-grid">
      <DetailFieldGroupCard
        title={locale === "ar" ? "الملف الوظيفي" : "Employment file"}
        illustrationSrc={OFFICE_EMPLOYED_ACCEPTED_ILLUSTRATION_SRC}
        items={[
          {
            label: locale === "ar" ? "الحالة" : "Status",
            value: (
              <Badge tone="neutral">
                {pickLocalized(ep.status, locale)}
              </Badge>
            ),
          },
          {
            label: locale === "ar" ? "جهة العمل" : "Employer",
            value: localizedOrDash(ep.employer, locale),
          },
          {
            label: locale === "ar" ? "المسمى" : "Job title",
            value: localizedOrDash(ep.jobTitle, locale),
          },
          {
            label: locale === "ar" ? "بداية العمل" : "Start date",
            value: stringOrDash(ep.startDate),
          },
          {
            label:
              locale === "ar" ? "دخل توظيف آخر" : "Other employment income",
            value: formatAed(ep.otherEmploymentIncome),
          },
        ]}
        trailing={
          <DataProvenanceTag provenance={ep.provenance} label={provenanceLabel} />
        }
      />
      <DetailFieldGroupCard
        title={tPanels("incomeReconciliation")}
        illustrationSrc={executiveSummaryIllustrationSrc("individualIncome")}
        items={[
          {
            label: tPanels("declaredSalary"),
            value: formatAed(ep.declaredMonthlySalary),
          },
          {
            label: tPanels("verifiedSalary"),
            value: formatAed(ep.verifiedMonthlySalary),
          },
          {
            label: locale === "ar" ? "تعارض بيانات" : "Discrepancy",
            value: (
              <Badge tone={ep.hasDiscrepancy ? "warning" : "success"}>
                {yesNo(ep.hasDiscrepancy, locale)}
              </Badge>
            ),
          },
          ...(ep.discrepancyNote
            ? [
                {
                  label: locale === "ar" ? "ملاحظة" : "Note",
                  value: pickLocalized(ep.discrepancyNote, locale),
                },
              ]
            : []),
        ]}
        trailing={
          <DataProvenanceTag provenance={ep.provenance} label={provenanceLabel} />
        }
      />
    </div>
  );
}

export function EmpowermentEducationPanel({
  ind,
  locale,
}: {
  ind: Individual360Record;
  locale: string;
}) {
  const ed = ind.empowerment.educationAndSkills;
  const tPanels = useTranslations("detail.empowermentPanels");

  const skillsText = ed.skills
    .map((s) => pickLocalized(s, locale))
    .join(locale === "ar" ? " · " : " · ");
  const certsText = ed.certifications
    .map((c) => pickLocalized(c, locale))
    .join(locale === "ar" ? " · " : " · ");

  return (
    <div className="executive-detail-field-group-grid">
      <DetailFieldGroupCard
        title={tPanels("academicProfile")}
        illustrationSrc={EDUCATION_AND_SKILLS_ILLUSTRATION_SRC}
        items={[
          {
            label: locale === "ar" ? "التعليم" : "Education",
            value: pickLocalized(ed.highestEducationLevel, locale),
          },
          {
            label: locale === "ar" ? "المؤهل" : "Qualification",
            value: pickLocalized(ed.qualification, locale),
          },
          {
            label: locale === "ar" ? "التخصص" : "Specialization",
            value: pickLocalized(ed.specialization, locale),
          },
          {
            label: locale === "ar" ? "المؤسسة" : "Institution",
            value: localizedOrDash(ed.institution, locale),
          },
          {
            label: locale === "ar" ? "سنة التخرج" : "Graduation",
            value: stringOrDash(ed.graduationYear),
          },
          {
            label: locale === "ar" ? "سنوات الخبرة" : "Experience (years)",
            value: String(ed.experienceYears),
          },
        ]}
      />
      <DetailFieldGroupCard
        title={tPanels("skillsAndCerts")}
        illustrationSrc={EDUCATION_AND_SKILLS_ILLUSTRATION_SRC}
        items={[
          {
            label: locale === "ar" ? "المهارات" : "Skills",
            value: skillsText || "—",
          },
          {
            label: locale === "ar" ? "الشهادات" : "Certifications",
            value: certsText || "—",
          },
        ]}
      />
    </div>
  );
}