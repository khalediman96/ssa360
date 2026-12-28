"use client";

import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Household360Record, Individual360Record } from "@/types/360.types";
import { DetailDataTable } from "@/components/dashboard-360/detail/DetailDataTable";
import {
  DetailTableAccordion,
  DetailTableAccordionStack,
} from "@/components/dashboard-360/detail/DetailTableAccordion";
import { EmpowermentActivationPanel } from "@/components/dashboard-360/detail/EmpowermentIndividualPanels";
import { pickLocalized } from "@/lib/utils/localized";
import { empowermentMemberStatusLabelI18n } from "@/lib/360/empowerment-display";
import { MemberTableChip } from "@/components/dashboard-360/detail/MemberTableChip";

/** Matches orbit `relatedSubTab` intents and `detail-subtab-panel-*` anchors. */
const EMPOWERMENT_SCROLL_SECTIONS: Record<string, string> = {
  overview: "detail-subtab-panel-overview",
  profile: "detail-subtab-panel-profile",
  offers: "detail-subtab-panel-offers",
  nafis: "detail-subtab-panel-nafis",
  employment: "detail-subtab-panel-employment",
  education: "detail-subtab-panel-education",
};

export function Tab4Empowerment({
  data,
  variant,
  detailSubTab,
  onDetailSubTabHandled,
  layout = "tabbed",
}: {
  data: Individual360Record | Household360Record;
  variant?: "individual" | "household";
  detailSubTab?: string;
  onDetailSubTabHandled?: () => void;
  layout?: "tabbed" | "stacked";
}) {
  const locale = useLocale();
  const tDetail = useTranslations("detail");
  const tMembers = useTranslations("detail.membersTable");

  useEffect(() => {
    if (layout === "stacked") return;
    if (!detailSubTab || variant === "household") return;
    const targetId = EMPOWERMENT_SCROLL_SECTIONS[detailSubTab];
    if (!targetId) return;

    const scrollToSection = () => {
      document
        .getElementById(targetId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    window.requestAnimationFrame(scrollToSection);
    window.setTimeout(scrollToSection, 280);
    onDetailSubTabHandled?.();
  }, [detailSubTab, onDetailSubTabHandled, variant, layout]);

  if (variant === "household") {
    const hh = data as Household360Record;

    return (
      <DetailTableAccordion title={tDetail("subTabs.empowermentOverview")}>
        <DetailDataTable
          compact
          columns={[
            {
              key: "name",
              header: locale === "ar" ? "الفرد" : "Member",
              render: (m) => pickLocalized(m.name, locale),
            },
            {
              key: "status",
              header: tDetail("membersTable.empowerment"),
              className: "executive-detail-table__cell--member-empowerment",
              render: (m) => (
                <MemberTableChip
                  tone={
                    m.empowermentStatus === "Activatable"
                      ? "positive"
                      : m.empowermentStatus === "Non-Activatable"
                        ? "neutral"
                        : "neutral"
                  }
                >
                  {empowermentMemberStatusLabelI18n(m.empowermentStatus, tMembers)}
                </MemberTableChip>
              ),
            },
            {
              key: "income",
              header: locale === "ar" ? "الدخل الشهري" : "Monthly income",
              render: (m) => String(m.monthlyIncome),
            },
          ]}
          rows={hh.members}
          getRowKey={(m) => m.eid}
        />
      </DetailTableAccordion>
    );
  }

  const ind = data as Individual360Record;
  const provenanceLabel = tDetail("provenanceLabel");

  return (
    <DetailTableAccordionStack>
      <DetailTableAccordion title={tDetail("membersTable.empowerment")}>
        <EmpowermentActivationPanel
          ind={ind}
          locale={locale}
          tDetail={tDetail}
          provenanceLabel={provenanceLabel}
        />
      </DetailTableAccordion>
      {ind.profile.addressHistory?.length ? (
        <DetailTableAccordion title={tDetail("addressHistory")}>
          <DetailDataTable
            compact
            columns={[
              {
                key: "type",
                header: locale === "ar" ? "النوع" : "Type",
                render: (row) => row.type,
              },
              {
                key: "addr",
                header: locale === "ar" ? "العنوان" : "Address",
                render: (row) => pickLocalized(row.address, locale),
              },
              {
                key: "from",
                header: locale === "ar" ? "من" : "From",
                render: (row) => row.effectiveFrom,
              },
              {
                key: "to",
                header: locale === "ar" ? "إلى" : "To",
                render: (row) => row.effectiveTo ?? "—",
              },
            ]}
            rows={ind.profile.addressHistory}
            getRowKey={(row) => row.id}
          />
        </DetailTableAccordion>
      ) : null}
    </DetailTableAccordionStack>
  );
}