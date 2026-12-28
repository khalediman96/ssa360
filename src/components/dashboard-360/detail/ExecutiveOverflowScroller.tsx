"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import {
  canScrollHorizontalTowardEnd,
  canScrollHorizontalTowardStart,
  scrollHorizontalTowardEnd,
  scrollHorizontalTowardStart,
} from "@/lib/scroll/horizontal-scroll";

export type OverflowAxes = "x" | "y" | "xy";

type ExecutiveOverflowScrollerProps = {
  children: ReactNode;
  axes?: OverflowAxes;
  className?: string;
  viewportClassName?: string;
  viewportProps?: HTMLAttributes<HTMLDivElement>;
  ariaLabel?: string;
  backLabel: string;
  forwardLabel: string;
  upLabel?: string;
  downLabel?: string;
  scrollStepPx?: number;
  /** When true, no inset padding around scroll content (e.g. data tables). */
  flushContent?: boolean;
  /** Native overflow scrollbar instead of chevron controls (sidesheets). */
  nativeScrollbar?: boolean;
  /** Optional ref to the scroll viewport (e.g. for motion scroll progress). */
  scrollViewportRef?: RefObject<HTMLDivElement | null>;
};

export function ExecutiveOverflowScroller({
  children,
  axes = "y",
  className,
  viewportClassName,
  viewportProps,
  ariaLabel,
  backLabel,
  forwardLabel,
  upLabel = backLabel,
  downLabel = forwardLabel,
  scrollStepPx,
  flushContent = false,
  nativeScrollbar = false,
  scrollViewportRef,
}: ExecutiveOverflowScrollerProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const assignViewportRef = useCallback(
    (node: HTMLDivElement | null) => {
      viewportRef.current = node;
      if (scrollViewportRef) {
        (
          scrollViewportRef as React.MutableRefObject<HTMLDivElement | null>
        ).current = node;
      }
    },
    [scrollViewportRef],
  );
  const showX = axes === "x" || axes === "xy";
  const showY = axes === "y" || axes === "xy";

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    const maxY = scrollHeight - clientHeight;
    setCanScrollLeft(canScrollHorizontalTowardStart(el));
    setCanScrollRight(canScrollHorizontalTowardEnd(el));
    setCanScrollUp(scrollTop > 4);
    setCanScrollDown(maxY > 4 && scrollTop < maxY - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(updateScrollState);
    const observeSubtree = (node: Element) => {
      ro.observe(node);
      for (const child of node.children) {
        if (child instanceof Element) observeSubtree(child);
      }
    };
    observeSubtree(el);
    el.addEventListener("scroll", updateScrollState, { passive: true });
    el.addEventListener("scrollend", updateScrollState);
    const raf = requestAnimationFrame(updateScrollState);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("scroll", updateScrollState);
      el.removeEventListener("scrollend", updateScrollState);
    };
  }, [updateScrollState, children]);

  const scrollHorizontal = useCallback(
    (dir: -1 | 1) => {
      const el = viewportRef.current;
      if (!el) return;
      const delta =
        scrollStepPx ?? Math.max(120, el.clientWidth * 0.8);
      if (dir < 0) {
        scrollHorizontalTowardStart(el, delta);
      } else {
        scrollHorizontalTowardEnd(el, delta);
      }
    },
    [scrollStepPx],
  );

  const scrollVertical = useCallback(
    (dir: -1 | 1) => {
      const el = viewportRef.current;
      if (!el) return;
      const delta =
        scrollStepPx ?? Math.max(80, el.clientHeight * 0.75);
      el.scrollBy({ top: dir * delta, behavior: "smooth" });
    },
    [scrollStepPx],
  );

  const { className: vpClass, ...restViewportProps } = viewportProps ?? {};

  const fadeEdges = !nativeScrollbar && axes !== "xy";
  const padForChevrons = !flushContent && !nativeScrollbar;

  return (
    <div
      className={cn(
        "executive-overflow-scroller",
        nativeScrollbar && "executive-overflow-scroller--native",
        fadeEdges && showX && canScrollLeft && "executive-overflow-scroller--fade-x-start",
        fadeEdges && showX && canScrollRight && "executive-overflow-scroller--fade-x-end",
        fadeEdges && showY && canScrollUp && "executive-overflow-scroller--fade-y-start",
        fadeEdges && showY && canScrollDown && "executive-overflow-scroller--fade-y-end",
        className,
      )}
    >
      {showY && !nativeScrollbar ? (
        <button
          type="button"
          className="executive-overflow-scroller__chevron executive-overflow-scroller__chevron--top"
          onClick={() => scrollVertical(-1)}
          disabled={!canScrollUp}
          aria-hidden={!canScrollUp}
          tabIndex={canScrollUp ? 0 : -1}
          aria-label={upLabel}
        >
          <ChevronUp className="h-4 w-4" aria-hidden />
        </button>
      ) : null}
      {showX && !nativeScrollbar ? (
        <button
          type="button"
          className="executive-overflow-scroller__chevron executive-overflow-scroller__chevron--left"
          onClick={() => scrollHorizontal(-1)}
          disabled={!canScrollLeft}
          aria-hidden={!canScrollLeft}
          tabIndex={canScrollLeft ? 0 : -1}
          aria-label={backLabel}
        >
          <ChevronLeft className="h-4 w-4 rtl:hidden" aria-hidden />
          <ChevronRight className="hidden h-4 w-4 rtl:block" aria-hidden />
        </button>
      ) : null}
      <div
        ref={assignViewportRef}
        className={cn(
          "executive-overflow-scroller__viewport",
          nativeScrollbar
            ? "executive-scroll-viewport--native"
            : "executive-scroll-viewport",
          padForChevrons && showX && "px-8",
          padForChevrons && showY && "py-8",
          viewportClassName,
          vpClass,
        )}
        aria-label={ariaLabel}
        {...restViewportProps}
      >
        {children}
      </div>
      {showX && !nativeScrollbar ? (
        <button
          type="button"
          className="executive-overflow-scroller__chevron executive-overflow-scroller__chevron--right"
          onClick={() => scrollHorizontal(1)}
          disabled={!canScrollRight}
          aria-hidden={!canScrollRight}
          tabIndex={canScrollRight ? 0 : -1}
          aria-label={forwardLabel}
        >
          <ChevronRight className="h-4 w-4 rtl:hidden" aria-hidden />
          <ChevronLeft className="hidden h-4 w-4 rtl:block" aria-hidden />
        </button>
      ) : null}
      {showY && !nativeScrollbar ? (
        <button
          type="button"
          className="executive-overflow-scroller__chevron executive-overflow-scroller__chevron--bottom"
          onClick={() => scrollVertical(1)}
          disabled={!canScrollDown}
          aria-hidden={!canScrollDown}
          tabIndex={canScrollDown ? 0 : -1}
          aria-label={downLabel}
        >
          <ChevronDown className="h-4 w-4" aria-hidden />
        </button>
      ) : null}
    </div>
  );
}