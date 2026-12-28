"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";
import { ExecutiveOverflowScroller } from "@/components/dashboard-360/detail/ExecutiveOverflowScroller";
import type { OrbitSection } from "@/lib/orbit/orbit-types";
import "@/styles/ssa-sidesheet.css";

export function OrbitSectionSidesheet({
  open,
  section,
  onClose,
  onOpenTab,
  closeLabel,
}: {
  open: boolean;
  section: OrbitSection | undefined;
  onClose: () => void;
  onOpenTab: (tab: TabId, subTab?: string) => void;
  closeLabel: string;
}) {
  const tTabs = useTranslations("tabs");
  const titleId = useId();
  const panelRef = useRef<HTMLElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [presenting, setPresenting] = useState(false);
  const sectionRef = useRef(section);
  if (section) sectionRef.current = section;
  const activeSection = section ?? sectionRef.current;

  useEffect(() => {
    if (open && section) {
      setMounted(true);
    }
  }, [open, section]);

  useEffect(() => {
    if (!mounted) {
      setPresenting(false);
      return;
    }
    if (open && section) {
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
  }, [mounted, open, section]);

  useEffect(() => {
    if (!mounted || presenting) return;
    if (open && section) return;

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
  }, [mounted, presenting, open, section]);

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

  if (typeof document === "undefined" || !mounted || !activeSection) return null;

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
        className="ssa-sidesheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!presenting}
      >
        <header className="ssa-sidesheet__header">
          <div className="ssa-sidesheet__titles">
            <h2 id={titleId} className="ssa-sidesheet__title">
              {activeSection.title}
            </h2>
            <p className="ssa-sidesheet__subtitle tabular-nums">
              {activeSection.headline}
            </p>
          </div>
          <button
            type="button"
            className="ssa-sidesheet__close"
            aria-label={closeLabel}
            onClick={onClose}
          >
            ×
          </button>
        </header>
        <ExecutiveOverflowScroller
          nativeScrollbar
          axes="y"
          className="ssa-sidesheet__body-scroll"
          viewportClassName="ssa-sidesheet__body"
          backLabel={tTabs("scrollTabsBack")}
          forwardLabel={tTabs("scrollTabsForward")}
          upLabel={tTabs("scrollContentUp")}
          downLabel={tTabs("scrollContentDown")}
        >
          {activeSection.rows.length > 0 ? (
            activeSection.rows.map((row) => (
              <div key={`${row.label}-${row.value}`} className="orbit-row">
                <b>{row.label}</b>
                <b className="tabular-nums">{row.value}</b>
              </div>
            ))
          ) : (
            <p className="orbit-sidesheet-empty">{activeSection.headline}</p>
          )}
        </ExecutiveOverflowScroller>
        <footer className="ssa-sidesheet__footer">
          <button
            type="button"
            className="ssa-sidesheet__action"
            onClick={() => {
              onClose();
              onOpenTab(activeSection.relatedTab, activeSection.relatedSubTab);
            }}
          >
            {activeSection.actionLabel}
          </button>
        </footer>
      </aside>
    </div>,
    document.body,
  );
}