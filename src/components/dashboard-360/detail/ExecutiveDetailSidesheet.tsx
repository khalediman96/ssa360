"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { ExecutiveOverflowScroller } from "@/components/dashboard-360/detail/ExecutiveOverflowScroller";
import { cn } from "@/lib/utils/cn";
import "@/styles/ssa-sidesheet.css";

export function ExecutiveDetailSidesheet({
  open,
  title,
  subtitle,
  description,
  children,
  footer,
  onClose,
  primaryCloseFooter = false,
  panelClassName,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  /** Full-width primary “Close” button in the footer. */
  primaryCloseFooter?: boolean;
  panelClassName?: string;
}) {
  const tTabs = useTranslations("tabs");
  const tOrbit = useTranslations("orbit");
  const closeLabel = tOrbit("close");
  const titleId = useId();
  const panelRef = useRef<HTMLElement | null>(null);
  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [presenting, setPresenting] = useState(false);

  const resetBodyScroll = useCallback(() => {
    const el = bodyScrollRef.current;
    if (el) el.scrollTop = 0;
  }, []);

  useEffect(() => {
    if (open) setMounted(true);
  }, [open]);

  useEffect(() => {
    if (!mounted) {
      setPresenting(false);
      return;
    }
    if (open) {
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        setPresenting(true);
        return;
      }
      let cancelled = false;
      const frame = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          if (!cancelled) setPresenting(true);
        });
      });
      return () => {
        cancelled = true;
        window.cancelAnimationFrame(frame);
      };
    }
    setPresenting(false);
  }, [mounted, open]);

  useEffect(() => {
    if (!mounted || presenting) return;
    if (open) return;

    const panel = panelRef.current;
    const finish = () => setMounted(false);
    const fallback = window.setTimeout(finish, 380);

    const onEnd = (e: TransitionEvent) => {
      if (e.target === panel && e.propertyName === "transform") {
        window.clearTimeout(fallback);
        finish();
      }
    };

    panel?.addEventListener("transitionend", onEnd);
    return () => {
      panel?.removeEventListener("transitionend", onEnd);
      window.clearTimeout(fallback);
    };
  }, [mounted, presenting, open]);

  useEffect(() => {
    if (!mounted || !presenting) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mounted, presenting, onClose]);

  useEffect(() => {
    if (!mounted || !presenting) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mounted, presenting]);

  useEffect(() => {
    if (!open || !presenting) return;
    resetBodyScroll();
    const raf = window.requestAnimationFrame(() => {
      resetBodyScroll();
      window.requestAnimationFrame(resetBodyScroll);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [open, presenting, resetBodyScroll]);

  if (typeof document === "undefined" || !mounted) return null;

  return createPortal(
    <div
      className={`ssa-sidesheet-root${presenting ? " is-open" : ""}`}
      data-state={presenting ? "open" : "closed"}
    >
      <button
        type="button"
        className="ssa-sidesheet-backdrop"
        aria-label={closeLabel}
        onClick={onClose}
      />
      <aside
        ref={panelRef}
        className={cn("ssa-sidesheet", panelClassName)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!presenting}
      >
        <header className="ssa-sidesheet__header">
          <div className="ssa-sidesheet__titles">
            <h2 id={titleId} className="ssa-sidesheet__title">
              {title}
            </h2>
            {subtitle ? (
              <p className="ssa-sidesheet__subtitle tabular-nums">{subtitle}</p>
            ) : null}
            {description ? (
              <p className="ssa-sidesheet__description">{description}</p>
            ) : null}
          </div>
          {primaryCloseFooter ? null : (
            <button
              type="button"
              className="ssa-sidesheet__close"
              aria-label={closeLabel}
              onClick={onClose}
            >
              ×
            </button>
          )}
        </header>
        <ExecutiveOverflowScroller
          nativeScrollbar
          axes="y"
          scrollViewportRef={bodyScrollRef}
          className="ssa-sidesheet__body-scroll"
          viewportClassName={cn(
            "ssa-sidesheet__body",
            primaryCloseFooter && "executive-detail-sidesheet__body",
          )}
          backLabel={tTabs("scrollTabsBack")}
          forwardLabel={tTabs("scrollTabsForward")}
          upLabel={tTabs("scrollContentUp")}
          downLabel={tTabs("scrollContentDown")}
        >
          {children}
        </ExecutiveOverflowScroller>
        {footer ? (
          <footer className="ssa-sidesheet__footer">{footer}</footer>
        ) : primaryCloseFooter ? (
          <footer className="ssa-sidesheet__footer">
            <button
              type="button"
              className="ssa-sidesheet__action executive-detail-sidesheet__close-action"
              onClick={onClose}
            >
              {closeLabel}
            </button>
          </footer>
        ) : null}
      </aside>
    </div>,
    document.body,
  );
}