import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";

export type OrbitTone = "stable" | "attention" | "action";

export type OrbitSection = {
  id: number;
  title: string;
  headline: string;
  /** When set, orbit card uses this kit path instead of the default id → illustration map. */
  illustrationSrc?: string;
  /** KPI-style secondary line on the orbit card face (under headline). */
  subtext?: string;
  tone: OrbitTone;
  rows: { label: string; value: string }[];
  relatedTab: TabId;
  /** Lined sub-tab within `relatedTab` (e.g. payments → history). */
  relatedSubTab?: string;
  actionLabel: string;
  /** Individual 360 — primary detail tab this module belongs to. */
  detailSection?: TabId;
};

export type OrbitModel = {
  reference: string;
  centerTitle: string;
  centerSubtitle: string;
  isIndividual: boolean;
  /** Member-view illustration inside the hub sphere (individual file). */
  hubAvatarSrc?: string | null;
  sections: OrbitSection[];
  /** Defaults to EXECUTIVE_KPI_RING_ORDER when omitted. */
  ringOrder?: readonly number[];
};

/** Executive KPI ring — 10 modules (visits + timeline off-ring). */
export const EXECUTIVE_KPI_RING_ORDER = [
  0, 2, 1, 11, 9, 5, 3, 4, 10, 7,
] as const;

/** Individual file — executive summary KPIs (orbit ring order). */
export const INDIVIDUAL_EXECUTIVE_KPI_RING_ORDER = [
  2, 1, 11, 9, 5, 7, 10, 4, 13, 3,
] as const;

/** Orbit module id — monthly deductions (individual KPI ring). */
export const ORBIT_MODULE_DEDUCTIONS = 13;

/** @deprecated Legacy 8-slot ring */
export const ORBIT_RING_ORDER = [0, 2, 1, 3, 4, 7, 6, 5] as const;

/** @deprecated Use EXECUTIVE_KPI_RING_ORDER */
export const HOUSEHOLD_ORBIT_RING_ORDER = EXECUTIVE_KPI_RING_ORDER;

/** Legacy fixed 8 positions (prefer getOrbitNodePositions). */
export const ORBIT_NODE_POSITIONS: ReadonlyArray<readonly [number, number]> = [
  [50, 14],
  [74, 24],
  [86, 50],
  [74, 76],
  [50, 86],
  [26, 76],
  [14, 50],
  [26, 24],
];

export type OrbitEllipseRadii = {
  radiusX: number;
  radiusY: number;
};

export type OrbitLayoutMetrics = {
  innerWidth: number;
  innerHeight: number;
  cardWidth: number;
  cardHeight: number;
  gap: number;
  count: number;
  /** Extra px kept between card edge and globe bounds (tilt/hover). */
  edgeBuffer?: number;
};

function clampOrbit(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function maxEllipseRadiusPercent(
  innerPx: number,
  halfCardPx: number,
  bufferPx: number,
): number {
  if (innerPx <= 0) return 28;
  return Math.max(20, 50 - ((halfCardPx + bufferPx) / innerPx) * 100);
}

/** Pick ellipse radii (%) so adjacent cards have gap and stay inside the globe. */
export function computeOrbitEllipseRadii(
  metrics: OrbitLayoutMetrics,
): OrbitEllipseRadii {
  const n = Math.max(1, metrics.count);
  const footprint = metrics.cardWidth + metrics.gap;
  const sinHalf = Math.sin(Math.PI / n);
  const chordRadiusPx = footprint / (2 * sinHalf);
  const hoverPad = 1.04;
  const buffer = metrics.edgeBuffer ?? 10;

  let radiusX = ((chordRadiusPx * hoverPad) / metrics.innerWidth) * 100;
  let radiusY = ((chordRadiusPx * hoverPad) / metrics.innerHeight) * 100;

  const maxRx = maxEllipseRadiusPercent(
    metrics.innerWidth,
    metrics.cardWidth / 2,
    buffer,
  );
  const maxRy = maxEllipseRadiusPercent(
    metrics.innerHeight,
    metrics.cardHeight / 2,
    buffer,
  );

  const dense = n >= 10;
  const minRx = dense ? 30 : 28;
  const minRy = dense ? 28 : 26;
  const capRx = Math.min(dense ? 46 : 42, maxRx);
  const capRy = Math.min(dense ? 38 : 36, maxRy);

  radiusX = clampOrbit(radiusX, Math.min(minRx, capRx), capRx);
  radiusY = clampOrbit(radiusY, Math.min(minRy, capRy), capRy);

  return { radiusX, radiusY };
}

const DEFAULT_ORBIT_RADII: Record<number, OrbitEllipseRadii> = {
  10: { radiusX: 41, radiusY: 32 },
};

/** Evenly spaced ellipse positions in % (cx, cy), first node at top. */
export function getOrbitNodePositions(
  count: number,
  radii?: OrbitEllipseRadii,
): ReadonlyArray<readonly [number, number]> {
  const n = Math.max(1, count);
  const fallback =
    DEFAULT_ORBIT_RADII[n] ??
    (n >= 10
      ? DEFAULT_ORBIT_RADII[10]
      : { radiusX: 38, radiusY: 36 });
  const radiusX = radii?.radiusX ?? fallback.radiusX;
  const radiusY = radii?.radiusY ?? fallback.radiusY;
  const startDeg = -90;

  return Array.from({ length: n }, (_, i) => {
    const deg = startDeg + (360 / n) * i;
    const rad = (deg * Math.PI) / 180;
    const x = 50 + radiusX * Math.cos(rad);
    const y = 50 + radiusY * Math.sin(rad);
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10] as const;
  });
}