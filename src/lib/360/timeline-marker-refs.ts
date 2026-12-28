import type { RefObject } from "react";

/** Stable per-index ref objects for measuring timeline dot positions. */
export function timelineMarkerRefAt(
  cache: RefObject<RefObject<HTMLDivElement | null>[]>,
  index: number,
): RefObject<HTMLDivElement | null> {
  const list = cache.current;
  if (!list[index]) {
    list[index] = { current: null };
  }
  return list[index];
}