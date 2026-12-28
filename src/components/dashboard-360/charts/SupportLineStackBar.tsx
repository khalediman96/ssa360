"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTranslations } from "next-intl";
import { formatAed } from "@/lib/utils/formatters";
import { wrapAedDisplay } from "@/components/ui/AedDisplay";
import { cn } from "@/lib/utils/cn";
import {
  SUPPORT_CHART_HEIGHT,
  useExecutiveChartTheme,
} from "@/components/dashboard-360/charts/useExecutiveChartTheme";

type CompareRow = { id: string; income: number };

export function SupportLineStackBar({
  income,
  benefit,
  supportLine,
  locale: _locale,
}: {
  income: number;
  benefit: number;
  supportLine: number;
  locale: string;
}) {
  const t = useTranslations("detail.financial");
  const theme = useExecutiveChartTheme();
  const safeIncome = Math.max(0, income);
  const safeLine = Math.max(0, supportLine);
  const safeBenefit = Math.max(0, benefit);
  const gap =
    safeLine > safeIncome ? safeLine - safeIncome : safeIncome - safeLine;
  const belowLine = safeIncome < safeLine;

  const axisMax =
    Math.max(safeLine, safeIncome, safeBenefit, 1) * 1.12;
  const chartData: CompareRow[] = [{ id: "cashflow", income: safeIncome }];

  const gapZoneStart = belowLine ? safeIncome : safeLine;
  const gapZoneEnd = belowLine ? safeLine : safeIncome;

  return (
    <div className="support-line-compare">
      <ul className="support-line-compare__legend" aria-hidden>
        <li>
          <span
            className="support-line-compare__legend-dot"
            style={{ background: theme.barPaid }}
          />
          {t("chartIncomeLabel")}
        </li>
        <li>
          <span
            className="support-line-compare__legend-dot support-line-compare__legend-dot--line"
            style={{ borderColor: theme.barBenefit }}
          />
          {t("supportLineThreshold")}
        </li>
        <li>
          <span
            className="support-line-compare__legend-dot"
            style={{ background: theme.barHold }}
          />
          {t("chartNetBenefitLabel")}
        </li>
      </ul>

      <p
        className={cn(
          "support-line-compare__status",
          belowLine
            ? "support-line-compare__status--below"
            : "support-line-compare__status--above",
        )}
      >
        {belowLine
          ? t("chartGapBelowSupportLine", { amount: formatAed(gap) })
          : t("chartGapAboveSupportLine", { amount: formatAed(gap) })}
      </p>

      <div
        className="support-line-compare__plot"
        style={{
          height: SUPPORT_CHART_HEIGHT,
          minHeight: SUPPORT_CHART_HEIGHT,
        }}
      >
        <ResponsiveContainer
          width="100%"
          height={SUPPORT_CHART_HEIGHT}
          minHeight={SUPPORT_CHART_HEIGHT}
          initialDimension={{ width: 320, height: SUPPORT_CHART_HEIGHT }}
        >
          <BarChart
            layout="vertical"
            data={chartData}
            margin={{ top: 20, right: 12, left: 4, bottom: 4 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={theme.grid}
              horizontal={false}
            />
            <XAxis
              type="number"
              domain={[0, axisMax]}
              tick={{ fill: theme.tick, fontSize: 10 }}
              axisLine={{ stroke: theme.grid }}
              tickLine={false}
              tickFormatter={(v) =>
                Number(v) >= 1000
                  ? `${Math.round(Number(v) / 1000)}k`
                  : String(v)
              }
            />
            <YAxis type="category" dataKey="id" hide width={0} />
            {gap > 0 ? (
              <ReferenceArea
                x1={gapZoneStart}
                x2={gapZoneEnd}
                strokeOpacity={0}
                fill={belowLine ? theme.barPaid : theme.barHold}
                fillOpacity={theme.isDark ? 0.22 : 0.14}
              />
            ) : null}
            <ReferenceLine
              x={safeLine}
              stroke={theme.barBenefit}
              strokeWidth={2}
              strokeDasharray="6 4"
              label={{
                value: t("supportLine"),
                position: "insideTopRight",
                fill: theme.tick,
                fontSize: 10,
                fontWeight: 600,
              }}
            />
            {safeBenefit > 0 && safeBenefit <= axisMax ? (
              <ReferenceLine
                x={safeBenefit}
                stroke={theme.barHold}
                strokeWidth={1.5}
                label={{
                  value: t("netBenefit"),
                  position: "insideBottomRight",
                  fill: theme.tick,
                  fontSize: 9,
                }}
              />
            ) : null}
            <Tooltip
              cursor={{ fill: theme.cursor }}
              content={({ active }) => {
                if (!active) return null;
                return (
                  <div
                    className="support-line-compare__tooltip"
                    style={{
                      background: theme.tooltipBg,
                      border: `1px solid ${theme.tooltipBorder}`,
                      color: theme.tooltipText,
                    }}
                  >
                    <p className="support-line-compare__tooltip-row">
                      <span>{t("chartIncomeLabel")}</span>
                      <span className="tabular-nums">
                        {formatAed(safeIncome)}
                      </span>
                    </p>
                    <p className="support-line-compare__tooltip-row">
                      <span>{t("supportLineThreshold")}</span>
                      <span className="tabular-nums">
                        {formatAed(safeLine)}
                      </span>
                    </p>
                    <p className="support-line-compare__tooltip-row">
                      <span>{t("chartNetBenefitLabel")}</span>
                      <span className="tabular-nums">
                        {formatAed(safeBenefit)}
                      </span>
                    </p>
                  </div>
                );
              }}
            />
            <Bar
              dataKey="income"
              name={t("chartIncomeLabel")}
              fill={theme.barPaid}
              radius={[0, 8, 8, 0]}
              barSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <dl className="support-line-compare__metrics">
        <div>
          <dt>{t("chartIncomeLabel")}</dt>
          <dd className="tabular-nums">
            {wrapAedDisplay(formatAed(safeIncome))}
          </dd>
        </div>
        <div>
          <dt>{t("supportLineThreshold")}</dt>
          <dd className="tabular-nums">
            {wrapAedDisplay(formatAed(safeLine))}
          </dd>
        </div>
        <div>
          <dt>{t("chartNetBenefitLabel")}</dt>
          <dd className="tabular-nums">
            {wrapAedDisplay(formatAed(safeBenefit))}
          </dd>
        </div>
      </dl>

      <p className="support-line-compare__hint">{t("chartCompareFootnote")}</p>
    </div>
  );
}