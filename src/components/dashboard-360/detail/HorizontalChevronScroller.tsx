"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import {
  canScrollHorizontalTowardEnd,
  canScrollHorizontalTowardStart,
  scrollHorizontalTowardEnd,
  scrollHorizontalTowardStart,
} from "@/lib/scroll/horizontal-scroll";

export type HorizontalChevronScrollerHandle = {
  scrollChildIntoView: (
    id: string,
    options?: ScrollIntoViewOptions,
  ) => void;
  scrollByStep: (direction: -1 | 1) => void;
  getViewport: () => HTMLDivElement | null;
};

type HorizontalChevronScrollerProps = {
  children: ReactNode;
  className?: string;
  viewportClassName?: string;
  viewportProps?: HTMLAttributes<HTMLDivElement>;
  ariaLabel?: string;
  backLabel: string;
  forwardLabel: string;
  /** Fixed pixel step; defaults to ~80% of viewport width */
  scrollStepPx?: number;
};

export const HorizontalChevronScroller = forwardRef<
  HorizontalChevronScrollerHandle,
  HorizontalChevronScrollerProps
>(function HorizontalChevronScroller(
  {
    children,
    className,
    viewportClassName,
    viewportProps,
    ariaLabel,
    backLabel,
    forwardLabel,
    scrollStepPx,
  },
  ref,
) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    setCanScrollLeft(canScrollHorizontalTowardStart(el));
    setCanScrollRight(canScrollHorizontalTowardEnd(el));
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(updateScrollState);
    ro.observe(el);
    el.addEventListener("scroll", updateScrollState, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", updateScrollState);
    };
  }, [updateScrollState]);

  const scrollByStep = useCallback(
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

  const scrollChildIntoView = useCallback(
    (id: string, options?: ScrollIntoViewOptions) => {
      const el = viewportRef.current?.querySelector<HTMLElement>(
        `[data-scroll-id="${CSS.escape(id)}"]`,
      );
      el?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
        ...options,
      });
    },
    [],
  );

  useImperativeHandle(
    ref,
    () => ({
      scrollChildIntoView,
      scrollByStep,
      getViewport: () => viewportRef.current,
    }),
    [scrollByStep, scrollChildIntoView],
  );

  const { className: vpClass, ...restViewportProps } = viewportProps ?? {};

  return (
    <div
      className={cn(
        "executive-h-scroller",
        canScrollLeft && "executive-h-scroller--fade-start",
        canScrollRight && "executive-h-scroller--fade-end",
        className,
      )}
    >
      <button
        type="button"
        className="executive-h-scroller__chevron executive-h-scroller__chevron--left"
        onClick={() => scrollByStep(-1)}
        disabled={!canScrollLeft}
        aria-hidden={!canScrollLeft}
        tabIndex={canScrollLeft ? 0 : -1}
        aria-label={backLabel}
      >
        <ChevronLeft className="h-4 w-4 rtl:hidden" aria-hidden />
        <ChevronRight className="hidden h-4 w-4 rtl:block" aria-hidden />
      </button>
      <div
        ref={viewportRef}
        className={cn(
          "executive-h-scroller__viewport px-8",
          viewportClassName,
          vpClass,
        )}
        aria-label={ariaLabel}
        {...restViewportProps}
      >
        {children}
      </div>
      <button
        type="button"
        className="executive-h-scroller__chevron executive-h-scroller__chevron--right"
        onClick={() => scrollByStep(1)}
        disabled={!canScrollRight}
        aria-hidden={!canScrollRight}
        tabIndex={canScrollRight ? 0 : -1}
        aria-label={forwardLabel}
      >
        <ChevronRight className="h-4 w-4 rtl:hidden" aria-hidden />
        <ChevronLeft className="hidden h-4 w-4 rtl:block" aria-hidden />
      </button>
    </div>
  );
});