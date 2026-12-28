"use client";

import type { CSSProperties, ReactNode } from "react";
import { Banknote, Calendar, CalendarCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { PaymentCycle } from "@/types/360.types";
import { formatAed } from "@/lib/utils/formatters";
import { wrapAedDisplay } from "@/components/ui/AedDisplay";
import { pickLocalized } from "@/lib/utils/localized";
import { Badge } from "@/components/ui/Badge";
import {
  paymentCycleBadgeVariant,
  paymentCycleStatusLabel,
} from "@/lib/360/payment-cycle-status";

type KpiTile = {
  key: string;
  label: string;
  value: ReactNode;
  icon?: typeof Calendar;
};

export function PaymentCycleDetailCards({ cycle }: { cycle: PaymentCycle }) {
  const locale = useLocale();
  const t = useTranslations("detail.payments");
  const notes = cycle.notes ? pickLocalized(cycle.notes, locale) : null;

  const refs = [
    cycle.holdRef ? { label: t("refHold"), value: cycle.holdRef } : null,
    cycle.caseRef ? { label: t("refCase"), value: cycle.caseRef } : null,
    cycle.cocRef ? { label: t("refCoc"), value: cycle.cocRef } : null,
    cycle.paymentRef ? { label: t("refPayment"), value: cycle.paymentRef } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  const kpiTiles: KpiTile[] = [
    {
      key: "status",
      label: t("status"),
      value: (
        <Badge variant={paymentCycleBadgeVariant(cycle.status)}>
          {paymentCycleStatusLabel(cycle.status, t)}
        </Badge>
      ),
    },
    {
      key: "scheduled",
      label: t("scheduledDate"),
      icon: Calendar,
      value: (
        <span className="tabular-nums">{cycle.scheduledDate}</span>
      ),
    },
    {
      key: "net",
      label: t("netAmount"),
      icon: Banknote,
      value: (
        <span className="tabular-nums">
          {wrapAedDisplay(formatAed(cycle.netAmount))}
        </span>
      ),
    },
  ];

  if (cycle.paymentDate) {
    kpiTiles.push({
      key: "paid",
      label: t("paidOn"),
      icon: CalendarCheck,
      value: <span className="tabular-nums">{cycle.paymentDate}</span>,
    });
  }

  return (
    <div className="executive-payment-cycle-detail">
      <ul
        className="executive-payment-cycle-detail__grid executive-payment-cycle-detail__grid--kpi"
        style={
          {
            "--payment-kpi-columns": String(kpiTiles.length),
          } as CSSProperties
        }
        aria-label={t("cycleDetailAria")}
      >
        {kpiTiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <li key={tile.key} className="executive-payment-cycle-detail__cell">
              <article className="executive-payment-cycle-detail__card executive-payment-cycle-detail__card--kpi">
                {Icon ? (
                  <span
                    className="executive-payment-cycle-detail__kpi-icon"
                    aria-hidden
                  >
                    <Icon className="h-[1.125rem] w-[1.125rem]" strokeWidth={1.75} />
                  </span>
                ) : null}
                <div className="executive-payment-cycle-detail__kpi-body">
                  <p className="executive-payment-cycle-detail__label">{tile.label}</p>
                  <p className="executive-payment-cycle-detail__value ssa-kpi-value">
                    {tile.value}
                  </p>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      {refs.length > 0 ? (
        <div className="executive-payment-cycle-detail__refs">
          {refs.map((ref) => (
            <span key={ref.value} className="executive-payment-cycle-detail__ref">
              <span className="executive-payment-cycle-detail__ref-label">
                {ref.label}
              </span>
              <span className="tabular-nums">{ref.value}</span>
            </span>
          ))}
        </div>
      ) : null}

      {notes ? (
        <article className="executive-payment-cycle-detail__notes">
          <p className="executive-payment-cycle-detail__label">{t("notes")}</p>
          <p className="executive-payment-cycle-detail__notes-body">{notes}</p>
        </article>
      ) : null}
    </div>
  );
}