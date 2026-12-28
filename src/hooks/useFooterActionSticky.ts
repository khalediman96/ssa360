"use client";

import type { RefObject } from "react";
import { useLayoutEffect } from "react";

const SCROLL_SHOW_PX = 48;

function getScrollY(): number {
  return (
    window.scrollY ||
    document.documentElement.scrollTop ||
    document.body.scrollTop ||
    0
  );
}

/**
 * Pin only the action bar to the viewport bottom after scroll-down.
 * Unpins when the portal footer (logo / locale) enters the viewport.
 */
export function useFooterActionSticky(
  actionRef: RefObject<HTMLElement | null>,
) {
  useLayoutEffect(() => {
    const action = actionRef.current;
    if (!action) return;

    const composite = action.closest(".ssa-footer-composite");
    const portalChrome = composite?.querySelector<HTMLElement>(".ssa-footer");
    if (!composite || !portalChrome) return;

    const placeholder = document.createElement("div");
    placeholder.className = "ssa-footer-action-placeholder";
    placeholder.setAttribute("aria-hidden", "true");
    action.parentNode?.insertBefore(placeholder, action);

    let pinned = false;
    let ticking = false;

    const setPinned = (next: boolean) => {
      if (next === pinned) return;
      pinned = next;
      action.classList.toggle("is-viewport-sticky", next);
      document.documentElement.classList.toggle(
        "ssa-footer-action-is-pinned",
        next,
      );
      placeholder.style.height = next ? `${action.offsetHeight}px` : "0";
    };

    const sync = () => {
      ticking = false;
      const scrollY = getScrollY();
      const portalTop = portalChrome.getBoundingClientRect().top;
      const portalBelowViewport = portalTop >= window.innerHeight - 1;
      const shouldPin = scrollY > SCROLL_SHOW_PX && portalBelowViewport;
      setPinned(shouldPin);
      if (pinned) {
        placeholder.style.height = `${action.offsetHeight}px`;
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(sync);
      }
    };

    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
      placeholder.remove();
      action.classList.remove("is-viewport-sticky");
      document.documentElement.classList.remove("ssa-footer-action-is-pinned");
    };
  }, [actionRef]);
}