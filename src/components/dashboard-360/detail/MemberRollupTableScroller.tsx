"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import {
  canScrollHorizontalTowardEnd,
  canScrollHorizontalTowardStart,
  horizontalScrollOffset,
  scrollHorizontalTowardEnd,
  scrollHorizontalTowardStart,
} from "@/lib/scroll/horizontal-scroll";

export function MemberRollupTableScroller({
  children,
  className,
  backLabel,
  forwardLabel,
  scrollStepPx = 280,
}: {
  children: ReactNode;
  className?: string;
  backLabel: string;
  forwardLabel: string;
  scrollStepPx?: number;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [canScrollBack, setCanScrollBack] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(false);
  const [isScrolledX, setIsScrolledX] = useState(false);

  const syncScrollState = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const offset = horizontalScrollOffset(el);
    setCanScrollBack(canScrollHorizontalTowardStart(el));
    setCanScrollForward(canScrollHorizontalTowardEnd(el));
    setIsScrolledX(offset > 4);
  }, []);

  useEffect(() => {
    syncScrollState();
    const el = viewportRef.current;
    if (!el) return;

    const onScroll = () => syncScrollState();
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("scrollend", onScroll);

    const ro = new ResizeObserver(() => syncScrollState());
    ro.observe(el);
    if (el.firstElementChild instanceof Element) {
      ro.observe(el.firstElementChild);
    }

    const raf = requestAnimationFrame(syncScrollState);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("scrollend", onScroll);
    };
  }, [syncScrollState, children]);

  const scroll = useCallback(
    (dir: -1 | 1) => {
      const el = viewportRef.current;
      if (!el) return;
      if (dir < 0) {
        scrollHorizontalTowardStart(el, scrollStepPx);
      } else {
        scrollHorizontalTowardEnd(el, scrollStepPx);
      }
      requestAnimationFrame(syncScrollState);
      window.setTimeout(syncScrollState, 350);
    },
    [scrollStepPx, syncScrollState],
  );

  return (
    <div
      className={cn(
        "executive-detail-table-wrap executive-detail-table-wrap--member-rollup-chevron",
        isScrolledX && "is-scrolled-x",
        className,
      )}
    >
      <div className="executive-member-rollup-toolbar">
        <div className="executive-member-rollup-toolbar__actions">
          <button
            type="button"
            className="executive-member-rollup-scroll__btn"
            onClick={() => scroll(-1)}
            disabled={!canScrollBack}
            aria-hidden={!canScrollBack}
            tabIndex={canScrollBack ? 0 : -1}
            aria-label={backLabel}
          >
            <ChevronLeft className="h-4 w-4 rtl:hidden" aria-hidden />
            <ChevronRight className="hidden h-4 w-4 rtl:block" aria-hidden />
          </button>
          <button
            type="button"
            className="executive-member-rollup-scroll__btn"
            onClick={() => scroll(1)}
            disabled={!canScrollForward}
            aria-hidden={!canScrollForward}
            tabIndex={canScrollForward ? 0 : -1}
            aria-label={forwardLabel}
          >
            <ChevronRight className="h-4 w-4 rtl:hidden" aria-hidden />
            <ChevronLeft className="hidden h-4 w-4 rtl:block" aria-hidden />
          </button>
        </div>
      </div>
      <div
        ref={viewportRef}
        className="executive-detail-table-viewport-x executive-scroll-viewport"
      >
        {children}
      </div>
    </div>
  );
}