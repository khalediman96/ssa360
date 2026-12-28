"use client";

import { useId, useMemo } from "react";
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
import { formatAed } from "@/lib/utils/formatters";
import {
  PAYMENT_CHART_HEIGHT,
  useExecutiveChartTheme,
} from "@/components/dashboard-360/charts/useExecutiveChartTheme";

type ChartPoint = {
  id: string;
  label: string;
  shortLabel: string;
  amount: number;
  kind: "wealth" | "limit";
};

export function WealthThresholdTrendChart({
  assessedWealth,
  assessedLabel,
  wealthThreshold,
}: {
  assessedWealth: number;
  assessedLabel: string;
  wealthThreshold: number;
}) {
  const theme = useExecutiveChartTheme();
  const t = useTranslations("detail.financial");
  const gradientId = `wealthThresholdArea-${useId().replace(/:/g, "")}`;

  const safeAssessed = Math.max(0, assessedWealth);
  const safeThreshold = Math.max(0, wealthThreshold);
  const withinLimit = safeAssessed <= safeThreshold;

  const data = useMemo<ChartPoint[]>(
    () => [
      {
        id: "wealth",
        label: assessedLabel,
        shortLabel: t("chartWealthShortAssessed"),
        amount: safeAssessed,
        kind: "wealth",
      },
      {
        id: "limit",
        label: t("chartWealthSeriesLimit"),
        shortLabel: t("chartWealthShortLimit"),
        amount: safeThreshold,
        kind: "limit",
      },
    ],
    [assessedLabel, safeAssessed, safeThreshold, t],
  );

  const legendItems = useMemo(
    () =>
      [
        {
          key: "wealth",
          color: withinLimit ? theme.barPaid : theme.barHold,
          label: assessedLabel,
        },
        {
          key: "limit",
          color: theme.barBenefit,
          label: t("wealthThreshold"),
        },
      ] as const,
    [assessedLabel, t, theme.barBenefit, theme.barHold, theme.barPaid, withinLimit],
  );

  const dotFill = (kind: ChartPoint["kind"]) =>
    kind === "wealth"
      ? withinLimit
        ? theme.barPaid
        : theme.barHold
      : theme.barBenefit;

  const renderDot = (props: {
    cx?: number;
    cy?: number;
    payload?: ChartPoint;
  }) => {
    const { cx, cy, payload } = props;
    if (cx == null || cy == null || !payload) return null;
    const fill = dotFill(payload.kind);
    return (
      <circle
        cx={cx}
        cy={cy}
        r={5}
        fill={fill}
        stroke={theme.dotRing}
        strokeWidth={1.75}
      />
    );
  };

  const areaStroke = withinLimit ? theme.barPaid : theme.barHold;

  return (
    <div className="executive-payment-trend">
      <div className="executive-payment-trend__head">
        <p className="executive-payment-trend__hint">{t("chartWealthTrendHint")}</p>
        <ul
          className="executive-payment-trend__legend"
          aria-label={t("wealthTitle")}
        >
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
          <ComposedChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={areaStroke}
                  stopOpacity={theme.areaFillTopOpacity}
                />
                <stop
                  offset="100%"
                  stopColor={areaStroke}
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
              dataKey="shortLabel"
              tick={{ fontSize: 11, fill: theme.tick }}
              axisLine={{ stroke: theme.grid }}
              tickLine={false}
              interval={0}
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
              cursor={{
                stroke: areaStroke,
                strokeWidth: 1,
                strokeDasharray: "4 4",
              }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0]?.payload as ChartPoint | undefined;
                if (!row) return null;
                return (
                  <div
                    className="executive-payment-trend__tooltip"
                    style={{
                      background: theme.tooltipBg,
                      border: `1px solid ${theme.tooltipBorder}`,
                      color: theme.tooltipText,
                    }}
                  >
                    <p className="executive-payment-trend__tooltip-title">
                      {row.label}
                    </p>
                    <ul className="executive-payment-trend__tooltip-rows">
                      <li>
                        <span>{row.label}</span>
                        <span className="tabular-nums">
                          {formatAed(row.amount)}
                        </span>
                      </li>
                    </ul>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="amount"
              stroke="none"
              fill={`url(#${gradientId})`}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="amount"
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