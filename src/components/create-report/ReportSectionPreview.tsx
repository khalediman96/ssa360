"use client";

import { useLocale } from "next-intl";
import type { Search360Result } from "@/types/360.types";
import type { ReportSectionId } from "@/lib/export/executive-report-sections";
import { ExecutiveKpiStrip } from "@/components/dashboard-360/ExecutiveKpiStrip";
import { DetailPanelShell } from "@/components/dashboard-360/detail/DetailPanelShell";
import { Tab1ExecutiveOverview } from "@/components/dashboard-360/tabs/Tab1ExecutiveOverview";
import { Tab2AppAndHousehold } from "@/components/dashboard-360/tabs/Tab2AppAndHousehold";
import { Tab3Financials } from "@/components/dashboard-360/tabs/Tab3Financials";
import { Tab4Empowerment } from "@/components/dashboard-360/tabs/Tab4Empowerment";
import {
  FundRecoverySection,
  Tab5CasesCompliance,
} from "@/components/dashboard-360/tabs/Tab5CasesCompliance";
import { Tab6FullTimeline } from "@/components/dashboard-360/tabs/Tab6FullTimeline";
import { Tab7Payments } from "@/components/dashboard-360/tabs/Tab7Payments";
import { Tab8HomeVisits } from "@/components/dashboard-360/tabs/Tab8HomeVisits";
import { CocHistorySummaryTable } from "@/components/dashboard-360/detail/CocHistorySummaryTable";
import { getPaymentHolds } from "@/lib/360/detail-selectors";

export function ReportSectionPreview({
  sectionId,
  result,
}: {
  sectionId: ReportSectionId;
  result: Search360Result;
}) {
  const locale = useLocale();
  const variant = result.view;
  const data = result.payload;

  return (
    <DetailPanelShell>
      <div className="create-report-section-preview">
        <ReportSectionPreviewBody
          sectionId={sectionId}
          result={result}
          locale={locale}
          variant={variant}
          data={data}
        />
      </div>
    </DetailPanelShell>
  );
}

function ReportSectionPreviewBody({
  sectionId,
  result,
  locale,
  variant,
  data,
}: {
  sectionId: ReportSectionId;
  result: Search360Result;
  locale: string;
  variant: "individual" | "household";
  data: Search360Result["payload"];
}) {
  switch (sectionId) {
    case "executiveKpis":
      return (
        <ExecutiveKpiStrip record={data} variant={variant} locale={locale} />
      );
    case "overview":
      return (
        <Tab1ExecutiveOverview
          data={data}
          variant={variant}
          previewSlice="summary"
        />
      );
    case "managementAlerts":
      return (
        <Tab1ExecutiveOverview
          data={data}
          variant={variant}
          previewSlice="managementAttention"
        />
      );
    case "cocSummary": {
      const cocs =
        result.view === "household"
          ? result.payload.householdCocHistory
          : result.payload.cocHistory;
      return (
        <CocHistorySummaryTable
          cocs={cocs}
          locale={locale}
          onSelect={() => {}}
        />
      );
    }
    case "appHousehold":
      return (
        <Tab2AppAndHousehold
          data={data}
          variant={variant}
          layout="stacked"
          detailSubTab="members"
        />
      );
    case "financials":
      return (
        <Tab3Financials data={data} variant={variant} layout="stacked" />
      );
    case "payments":
      return (
        <Tab7Payments data={data} layout="tabbed" detailSubTab="history" />
      );
    case "paymentHolds":
      return (
        <Tab7Payments data={data} layout="tabbed" detailSubTab="holds" />
      );
    case "fundRecovery": {
      const fundRecovery = data.fundRecovery ?? [];
      const holds = getPaymentHolds(data);
      return (
        <FundRecoverySection
          locale={locale}
          rows={fundRecovery}
          holds={holds}
        />
      );
    }
    case "visits":
      return variant === "household" ? (
        <Tab8HomeVisits data={data} layout="stacked" />
      ) : null;
    case "empowerment":
      return (
        <Tab4Empowerment data={data} variant={variant} layout="stacked" />
      );
    case "casesCompliance":
      return (
        <Tab5CasesCompliance
          data={data}
          variant={variant}
          layout="tabbed"
          detailSubTab="cases"
        />
      );
    case "timeline":
      return (
        <Tab6FullTimeline data={data} variant={variant} layout="stacked" />
      );
    default:
      return null;
  }
}