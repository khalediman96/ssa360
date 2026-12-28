import type { PaymentHoldRecord } from "@/types/360.types";
import type { DetailColumn } from "@/components/dashboard-360/detail/DetailDataTable";
import { formatAed } from "@/lib/utils/formatters";
import { pickLocalized } from "@/lib/utils/localized";

export function paymentHoldTableColumns(
  locale: string,
): DetailColumn<PaymentHoldRecord>[] {
  const ar = locale === "ar";
  return [
    {
      key: "ref",
      header: ar ? "المرجع" : "Reference",
      render: (h) => h.holdNumber,
    },
    {
      key: "type",
      header: ar ? "النوع" : "Type",
      render: (h) => pickLocalized(h.holdType, locale),
    },
    {
      key: "reason",
      header: ar ? "السبب" : "Reason",
      render: (h) => pickLocalized(h.reason, locale),
    },
    {
      key: "start",
      header: ar ? "البداية" : "Start",
      render: (h) => h.startDate,
    },
    {
      key: "release",
      header: ar ? "الرفع" : "Release",
      render: (h) => h.releaseDate ?? "—",
    },
    {
      key: "cycles",
      header: ar ? "الدورات" : "Cycles",
      render: (h) =>
        h.cyclesAffected
          .map((c) => pickLocalized(c, locale))
          .join(ar ? " · " : " · ") || "—",
    },
    {
      key: "status",
      header: ar ? "الحالة" : "Status",
      render: (h) => h.status,
    },
    {
      key: "amt",
      header: ar ? "المبلغ" : "Amount",
      render: (h) => formatAed(h.amount),
    },
  ];
}