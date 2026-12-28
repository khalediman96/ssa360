import { G, Line, Rect, Svg, Text, View } from "@react-pdf/renderer";
import type {
  PdfChartBlock,
  PdfPaymentChartPoint,
} from "@/lib/export/executive-360-pdf-types";

const CHART_W = 480;
const SUPPORT_H = 72;
const WEALTH_H = 88;
const PAYMENT_H = 120;

const COLORS = {
  barPaid: "#bf8521",
  barHold: "#92400e",
  barScheduled: "#9a9085",
  barBenefit: "#6f5b40",
  grid: "#e8e2d8",
  gapFill: "rgba(158, 107, 23, 0.14)",
  wealthLimit: "#d9cfc0",
};

function statusColor(kind: "paid" | "hold" | "scheduled"): string {
  if (kind === "hold") return COLORS.barHold;
  if (kind === "scheduled") return COLORS.barScheduled;
  return COLORS.barPaid;
}

function SupportLineChartSvg({
  income,
  benefit,
  supportLine,
}: {
  income: number;
  benefit: number;
  supportLine: number;
}) {
  const padX = 12;
  const plotW = CHART_W - padX * 2;
  const axisMax = Math.max(supportLine, income, benefit, 1) * 1.12;
  const x = (v: number) => padX + (v / axisMax) * plotW;
  const barH = 22;
  const barY = 28;
  const belowLine = income < supportLine;
  const gapStart = belowLine ? income : supportLine;
  const gapEnd = belowLine ? supportLine : income;

  return (
    <Svg width={CHART_W} height={SUPPORT_H} viewBox={`0 0 ${CHART_W} ${SUPPORT_H}`}>
      <Line
        x1={padX}
        y1={barY + barH + 8}
        x2={CHART_W - padX}
        y2={barY + barH + 8}
        stroke={COLORS.grid}
        strokeWidth={1}
      />
      {gapEnd > gapStart ? (
        <Rect
          x={x(gapStart)}
          y={barY - 4}
          width={Math.max(x(gapEnd) - x(gapStart), 1)}
          height={barH + 8}
          fill={COLORS.gapFill}
        />
      ) : null}
      <Rect
        x={padX}
        y={barY}
        width={Math.max(x(income) - padX, 2)}
        height={barH}
        fill={COLORS.barPaid}
        rx={2}
      />
      <Line
        x1={x(supportLine)}
        y1={12}
        x2={x(supportLine)}
        y2={barY + barH + 8}
        stroke={COLORS.barBenefit}
        strokeWidth={1.5}
        strokeDasharray="4 3"
      />
      <Line
        x1={x(benefit) - 5}
        y1={barY - 2}
        x2={x(benefit) + 5}
        y2={barY - 2}
        stroke={COLORS.barHold}
        strokeWidth={2.5}
      />
    </Svg>
  );
}

function WealthCompareChartSvg({
  wealth,
  limit,
}: {
  wealth: number;
  limit: number;
}) {
  const padX = 40;
  const barW = 72;
  const gap = 48;
  const plotH = 56;
  const baseY = WEALTH_H - 18;
  const axisMax = Math.max(wealth, limit, 1) * 1.08;
  const h = (v: number) => (v / axisMax) * plotH;
  const leftX = padX;
  const rightX = padX + barW + gap;

  return (
    <Svg width={CHART_W} height={WEALTH_H} viewBox={`0 0 ${CHART_W} ${WEALTH_H}`}>
      <Line
        x1={padX - 8}
        y1={baseY}
        x2={CHART_W - padX + 8}
        y2={baseY}
        stroke={COLORS.grid}
        strokeWidth={1}
      />
      <Rect
        x={leftX}
        y={baseY - h(wealth)}
        width={barW}
        height={Math.max(h(wealth), 2)}
        fill={COLORS.barPaid}
        rx={2}
      />
      <Rect
        x={rightX}
        y={baseY - h(limit)}
        width={barW}
        height={Math.max(h(limit), 2)}
        fill={COLORS.wealthLimit}
        stroke={COLORS.barBenefit}
        strokeWidth={0.75}
        rx={2}
      />
    </Svg>
  );
}

function PaymentTrendChartSvg({ points }: { points: PdfPaymentChartPoint[] }) {
  const padX = 16;
  const padBottom = 22;
  const plotW = CHART_W - padX * 2;
  const plotH = PAYMENT_H - padBottom - 12;
  const baseY = PAYMENT_H - padBottom;
  const n = points.length;
  const maxNet = Math.max(...points.map((p) => p.net), 1);
  const slotW = n > 0 ? plotW / n : plotW;
  const barW = Math.min(28, slotW * 0.55);

  return (
    <Svg width={CHART_W} height={PAYMENT_H} viewBox={`0 0 ${CHART_W} ${PAYMENT_H}`}>
      <Line
        x1={padX}
        y1={baseY}
        x2={CHART_W - padX}
        y2={baseY}
        stroke={COLORS.grid}
        strokeWidth={1}
      />
      {points.map((p, i) => {
        const cx = padX + slotW * i + slotW / 2;
        const bh = (p.net / maxNet) * plotH;
        const color = statusColor(p.statusKind);
        return (
          <G key={`${p.label}-${i}`}>
            <Rect
              x={cx - barW / 2}
              y={baseY - bh}
              width={barW}
              height={Math.max(bh, 2)}
              fill={color}
              rx={2}
            />
            <Text
              x={cx}
              y={PAYMENT_H - 6}
              textAnchor="middle"
              style={{ fontSize: 7, fill: COLORS.barBenefit }}
            >
              {p.label}
            </Text>
          </G>
        );
      })}
    </Svg>
  );
}

export function PdfChartBlockView({
  block,
  styles,
  bodyFont,
}: {
  block: PdfChartBlock;
  styles: ReturnType<
    typeof import("@/lib/export/executive-360-pdf-styles").createPdfStyles
  >;
  bodyFont: string;
}) {
  return (
    <View style={styles.chartBlock} wrap={false}>
      <Text style={[styles.chartTitle, { fontFamily: bodyFont }]}>
        {block.title}
      </Text>
      {block.variant === "supportLine" ? (
        <SupportLineChartSvg
          income={block.income}
          benefit={block.benefit}
          supportLine={block.supportLine}
        />
      ) : null}
      {block.variant === "wealthCompare" ? (
        <WealthCompareChartSvg wealth={block.wealth} limit={block.limit} />
      ) : null}
      {block.variant === "paymentTrend" ? (
        <PaymentTrendChartSvg points={block.points} />
      ) : null}
      <View style={styles.chartLegend}>
        {block.variant === "supportLine" ? (
          <>
            <Text style={[styles.chartLegendItem, { fontFamily: bodyFont }]}>
              ● {block.labels.income}
            </Text>
            <Text style={[styles.chartLegendItem, { fontFamily: bodyFont }]}>
              ┄ {block.labels.supportLine}
            </Text>
            <Text style={[styles.chartLegendItem, { fontFamily: bodyFont }]}>
              ▲ {block.labels.benefit}
            </Text>
          </>
        ) : null}
        {block.variant === "wealthCompare" ? (
          <>
            <Text style={[styles.chartLegendItem, { fontFamily: bodyFont }]}>
              ● {block.labels.assessed}
            </Text>
            <Text style={[styles.chartLegendItem, { fontFamily: bodyFont }]}>
              ▢ {block.labels.limit}
            </Text>
          </>
        ) : null}
        {block.variant === "paymentTrend" ? (
          <>
            <Text style={[styles.chartLegendItem, { fontFamily: bodyFont }]}>
              ● {block.labels.paid}
            </Text>
            <Text style={[styles.chartLegendItem, { fontFamily: bodyFont }]}>
              ● {block.labels.hold}
            </Text>
            <Text style={[styles.chartLegendItem, { fontFamily: bodyFont }]}>
              ● {block.labels.scheduled}
            </Text>
          </>
        ) : null}
      </View>
      {block.caption ? (
        <Text style={[styles.chartCaption, { fontFamily: bodyFont }]}>
          {block.caption}
        </Text>
      ) : null}
    </View>
  );
}