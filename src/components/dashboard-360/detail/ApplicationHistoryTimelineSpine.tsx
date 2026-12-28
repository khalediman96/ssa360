"use client";

import {
  useCallback,
  useLayoutEffect,
  useState,
  type RefObject,
} from "react";
import type { MilestoneStep } from "@/types/360.types";

type Point = { x: number; y: number };

type PathSegment = { d: string; visited: boolean };

type SpinePaths = {
  width: number;
  height: number;
  mainMuted: string;
  mainVisitedSegments: PathSegment[];
  fork: string;
  forkVisited: boolean;
  branchMuted: string;
  branchVisitedSegments: PathSegment[];
};

function markerCenter(el: HTMLElement, root: HTMLElement): Point {
  const er = el.getBoundingClientRect();
  const rr = root.getBoundingClientRect();
  return {
    x: er.left + er.width / 2 - rr.left,
    y: er.top + er.height / 2 - rr.top,
  };
}

function milestoneVisited(step: MilestoneStep): boolean {
  if (step.stepStatus === "upcoming") return false;
  if (step.isCurrent || step.stepStatus === "current") return true;
  if (step.stepStatus === "completed") return true;
  return false;
}

function segmentBetween(a: Point, b: Point): string {
  return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
}

function buildPaths(
  root: HTMLElement,
  mainMarkers: (HTMLElement | null)[],
  mainSteps: MilestoneStep[],
  branchMarkers: (HTMLElement | null)[],
  branchSteps: MilestoneStep[],
  branchAnchorIndex: number,
): SpinePaths | null {
  const mains = mainMarkers.filter(Boolean) as HTMLElement[];
  if (mains.length < 1 || mainSteps.length !== mains.length) return null;

  const mainPts = mains.map((m) => markerCenter(m, root));
  const mainMuted = mainPts
    .map((p, index) => `${index === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");

  const mainVisitedSegments: PathSegment[] = [];
  for (let i = 0; i < mainPts.length - 1; i += 1) {
    const dest = mainSteps[i + 1];
    mainVisitedSegments.push({
      d: segmentBetween(mainPts[i], mainPts[i + 1]),
      visited: milestoneVisited(dest),
    });
  }

  const mainY = mainPts[0]?.y ?? 0;

  let fork = "";
  let forkVisited = false;
  let branchMuted = "";
  const branchVisitedSegments: PathSegment[] = [];

  const branches = branchMarkers.filter(Boolean) as HTMLElement[];
  if (
    branches.length > 0 &&
    branchSteps.length === branches.length &&
    branchAnchorIndex >= 0 &&
    branchAnchorIndex < mainPts.length
  ) {
    const anchor = mainPts[branchAnchorIndex];
    const branchPts = branches.map((m) => markerCenter(m, root));
    const branchY = branchPts[0].y;
    const branchEnd = branchPts[branchPts.length - 1];

    fork = `M ${anchor.x} ${mainY} V ${branchY}`;
    forkVisited =
      branchSteps.length > 0 && milestoneVisited(branchSteps[0]);

    branchMuted = `M ${branchPts[0].x} ${branchY} H ${branchEnd.x}`;

    for (let i = 0; i < branchPts.length - 1; i += 1) {
      branchVisitedSegments.push({
        d: segmentBetween(branchPts[i], branchPts[i + 1]),
        visited: milestoneVisited(branchSteps[i + 1]),
      });
    }
  }

  return {
    width: root.scrollWidth,
    height: root.scrollHeight,
    mainMuted,
    mainVisitedSegments,
    fork,
    forkVisited,
    branchMuted,
    branchVisitedSegments,
  };
}

export function ApplicationHistoryTimelineSpine({
  rootRef,
  scrollContainerRef,
  mainSteps,
  branchSteps,
  mainMarkerRefObjects,
  branchMarkerRefObjects,
  branchAnchorIndex,
}: {
  rootRef: RefObject<HTMLElement | null>;
  scrollContainerRef: RefObject<HTMLElement | null>;
  mainSteps: MilestoneStep[];
  branchSteps: MilestoneStep[];
  mainMarkerRefObjects: RefObject<HTMLDivElement | null>[];
  branchMarkerRefObjects: RefObject<HTMLDivElement | null>[];
  branchAnchorIndex: number;
}) {
  const [paths, setPaths] = useState<SpinePaths | null>(null);

  const measure = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const next = buildPaths(
      root,
      mainMarkerRefObjects.map((r) => r.current),
      mainSteps,
      branchMarkerRefObjects.map((r) => r.current),
      branchSteps,
      branchAnchorIndex,
    );
    setPaths(next);
  }, [
    rootRef,
    mainSteps,
    branchSteps,
    mainMarkerRefObjects,
    branchMarkerRefObjects,
    branchAnchorIndex,
  ]);

  useLayoutEffect(() => {
    measure();
    const raf = requestAnimationFrame(() => measure());
    const raf2 = requestAnimationFrame(() =>
      requestAnimationFrame(() => measure()),
    );
    const root = rootRef.current;
    if (!root) return () => cancelAnimationFrame(raf);

    const ro = new ResizeObserver(() => measure());
    ro.observe(root);

    const viewport = scrollContainerRef.current;
    viewport?.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);

    void (
      typeof document !== "undefined" && "fonts" in document
        ? document.fonts.ready.then(() => measure())
        : Promise.resolve()
    );

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(raf2);
      ro.disconnect();
      viewport?.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure, rootRef, scrollContainerRef]);

  if (!paths) return null;

  const hasBranch = Boolean(paths.fork && paths.branchMuted);

  return (
    <svg
      aria-hidden
      className="application-history-timeline__spine pointer-events-none absolute left-0 top-0 overflow-visible"
      width={paths.width}
      height={paths.height}
      viewBox={`0 0 ${paths.width} ${paths.height}`}
      preserveAspectRatio="xMinYMin meet"
    >
      <path
        d={paths.mainMuted}
        fill="none"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-border"
      />
      {paths.mainVisitedSegments
        .filter((seg) => seg.visited)
        .map((seg, index) => (
          <path
            key={`main-visited-${index}`}
            d={seg.d}
            fill="none"
            strokeWidth={2}
            strokeLinecap="round"
            className="stroke-[var(--ssa-primary)]"
          />
        ))}
      {hasBranch ? (
        <>
          <path
            d={paths.fork}
            fill="none"
            strokeWidth={2}
            strokeLinecap="round"
            className={
              paths.forkVisited
                ? "stroke-[var(--ah-branch-gold,#bf8521)]"
                : "stroke-[var(--ah-branch-gold,#bf8521)] opacity-40"
            }
          />
          <path
            d={paths.branchMuted}
            fill="none"
            strokeWidth={1}
            className="stroke-[var(--ah-branch-gold,#bf8521)] opacity-25"
          />
          {paths.branchVisitedSegments
            .filter((seg) => seg.visited)
            .map((seg, index) => (
              <path
                key={`branch-visited-${index}`}
                d={seg.d}
                fill="none"
                strokeWidth={2}
                strokeLinecap="round"
                className="stroke-[var(--ah-branch-gold,#bf8521)]"
              />
            ))}
        </>
      ) : null}
    </svg>
  );
}