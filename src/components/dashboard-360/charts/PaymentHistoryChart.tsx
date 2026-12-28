"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PaymentCycle } from "@/types/360.types";
import { formatAed } from "@/lib/utils/formatters";
import {
  PAYMENT_CHART_HEIGHT,
  useExecutiveChartTheme,
} from "@/components/dashboard-360/charts/useExecutiveChartTheme";
import { DetailEmptyState } from "@/components/ui/EmptyState";

function parseCycleLabel(label: string): { month: string; year: string; short: string } {
  const parts = label.trim().split(/\s+/);
  const month = parts[0] ?? label;
  const year = parts[1] ?? "";
  return { month, year, short: month.slice(0, 3) };
}

function statusFill(
  status: PaymentCycle["status"],
  theme: ReturnType<typeof useExecutiveChartTheme>,
): string {
  if (status === "OnHold") return theme.barHold;
  if (status === "Scheduled" || status === "Pending") return theme.barScheduled;
  return theme.barPaid;
}

type ChartPoint = {
  id: string;
  label: string;
  shortMonth: string;
  net: number;
  deductions: number;
  gross: number;
  status: PaymentCycle["status"];
};

export function PaymentHistoryChart({
  cycles,
  selectedId,
  onSelect,
}: {
  cycles: PaymentCycle[];
  selectedId?: string;
  onSelect?: (id: string) => void;
}) {
  const theme = useExecutiveChartTheme();
  const t = useTranslations("detail.payments");
  const tTabs = useTranslations("tabs");

  const data = useMemo<ChartPoint[]>(
    () =>
      cycles.map((c) => {
        const { short } = parseCycleLabel(c.cycleLabel);
        return {
          id: c.id,
          label: c.cycleLabel,
          shortMonth: short,
          net: c.netAmount,
          deductions: c.deductions,
          gross: c.grossBenefit,
          status: c.status,
        };
      }),
    [cycles],
  );

  const legendItems = useMemo(
    () =>
      [
        { key: "paid", color: theme.barPaid, label: t("statusPaid") },
        { key: "hold", color: theme.barHold, label: t("statusOnHold") },
        {
          key: "scheduled",
          color: theme.barScheduled,
          label: t("statusScheduled"),
        },
      ] as const,
    [t, theme.barHold, theme.barPaid, theme.barScheduled],
  );

  const tEmpty = useTranslations("detail.empty");

  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center"
        style={{ height: PAYMENT_CHART_HEIGHT }}
      >
        <DetailEmptyState message={tEmpty("noChartData")} icon="chart" />
      </div>
    );
  }

  const renderDot = (props: {
    cx?: number;
    cy?: number;
    payload?: ChartPoint;
  }) => {
    const { cx, cy, payload } = props;
    if (cx == null || cy == null || !payload) return null;
    const active = selectedId === payload.id;
    const fill = statusFill(payload.status, theme);
    return (
      <circle
        cx={cx}
        cy={cy}
        r={active ? 6 : 4}
        fill={fill}
        stroke={
          active
            ? theme.isDark
              ? "#fff4dc"
              : theme.tooltipText
            : theme.dotRing
        }
        strokeWidth={active ? 2.5 : 1.75}
        style={{ cursor: onSelect ? "pointer" : "default" }}
        onClick={(event) => {
          event.stopPropagation();
          onSelect?.(payload.id);
        }}
      />
    );
  };

  return (
    <div className="executive-payment-trend">
      <div className="executive-payment-trend__head">
        <p className="executive-payment-trend__hint">{t("trendHint")}</p>
        <ul className="executive-payment-trend__legend" aria-label={tTabs("payments")}>
          {legendItems.map((item) => (
            <li key={item.key}>
              <span
                className="executive-payment-trend__legend-dot"
                style={{ background: item.color }}
                aria-hidden
              />
              {item.label}
            </li>
          ))}
        </ul>
      </div>
      <div
        className="executive-detail-chart w-full executive-payment-trend__plot"
        style={{
          height: PAYMENT_CHART_HEIGHT,
          minHeight: PAYMENT_CHART_HEIGHT,
        }}
      >
        <ResponsiveContainer width="100%" height={PAYMENT_CHART_HEIGHT}>
          <ComposedChart
            data={data}
            margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
            onClick={(state) => {
              if (!state || !("activePayload" in state)) return;
              const payload = (
                state as { activePayload?: { payload?: ChartPoint }[] }
              ).activePayload?.[0]?.payload;
              if (payload?.id) onSelect?.(payload.id);
            }}
          >
            <defs>
              <linearGradient id="execPaymentAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={theme.barPaid}
                  stopOpacity={theme.areaFillTopOpacity}
                />
                <stop
                  offset="100%"
                  stopColor={theme.barPaid}
                  stopOpacity={theme.areaFillBottomOpacity}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={theme.grid}
              vertical={false}
            />
            <XAxis
              dataKey="shortMonth"
              tick={{ fontSize: 11, fill: theme.tick }}
              axisLine={{ stroke: theme.grid }}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={12}
            />
            <YAxis
              tick={{ fontSize: 10, fill: theme.tick }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
              width={40}
              domain={[0, "auto"]}
            />
            <Tooltip
              cursor={{ stroke: theme.barPaid, strokeWidth: 1, strokeDasharray: "4 4" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0]?.payload as ChartPoint | undefined;
                if (!row) return null;
                const rows = [
                  { label: t("legendGross"), value: row.gross },
                  ...(row.deductions > 0
                    ? [{ label: t("legendDeductions"), value: -row.deductions }]
                    : []),
                  { label: t("legendNet"), value: row.net },
                ];
                return (
                  <div
                    className="executive-payment-trend__tooltip"
                    style={{
                      background: theme.tooltipBg,
                      border: `1px solid ${theme.tooltipBorder}`,
                      color: theme.tooltipText,
                    }}
                  >
                    <p className="executive-payment-trend__tooltip-title">{row.label}</p>
                    <ul className="executive-payment-trend__tooltip-rows">
                      {rows.map((line) => (
                        <li key={line.label}>
                          <span>{line.label}</span>
                          <span className="tabular-nums">
                            {line.value < 0
                              ? `−${formatAed(-line.value)}`
                              : formatAed(line.value)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="net"
              name="net"
              stroke="none"
              fill="url(#execPaymentAreaFill)"
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="net"
              name="net"
              stroke={theme.barBenefit}
              strokeWidth={theme.isDark ? 2.5 : 2}
              dot={renderDot}
              activeDot={{ r: 7 }}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}