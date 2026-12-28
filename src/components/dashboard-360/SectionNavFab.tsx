"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type TransitionEvent,
} from "react";
import { useTranslations } from "next-intl";
import { executiveScrollOffsetPx } from "@/lib/scroll/executive-scroll-into-view";
import { cn } from "@/lib/utils/cn";

const FILTER_LIST_ICON = "/assets/icons/standard/filter-list.svg";

export type SectionNavItem = {
  id: string;
  label: string;
  elementId: string;
};

export function SectionNavFab({
  items,
  activeId,
  onNavigate,
}: {
  items: SectionNavItem[];
  activeId?: string;
  onNavigate: (id: string) => void;
}) {
  const t = useTranslations("dashboard");
  const [open, setOpen] = useState(false);
  const [flyoutMounted, setFlyoutMounted] = useState(false);
  const [flyoutVisible, setFlyoutVisible] = useState(false);
  const [spyId, setSpyId] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  const highlightedId = spyId ?? activeId ?? items[0]?.id;

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (open) {
      setFlyoutMounted(true);
      const frame = requestAnimationFrame(() => {
        requestAnimationFrame(() => setFlyoutVisible(true));
      });
      return () => cancelAnimationFrame(frame);
    }
    setFlyoutVisible(false);
    const unmountFallback = window.setTimeout(() => {
      setFlyoutMounted(false);
    }, 420);
    return () => window.clearTimeout(unmountFallback);
  }, [open]);

  const handleFlyoutTransitionEnd = useCallback(
    (event: TransitionEvent<HTMLElement>) => {
      if (event.target !== event.currentTarget) return;
      if (event.propertyName !== "opacity") return;
      if (open) return;
      setFlyoutMounted(false);
    },
    [open],
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const root = rootRef.current;
      if (root && !root.contains(e.target as Node)) {
        close();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, close]);

  useEffect(() => {
    if (items.length === 0) return;
    const offset = executiveScrollOffsetPx();
    const margin = `-${offset + 8}px 0px -40% 0px`;
    const knownIds = new Set(items.map((item) => item.elementId));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting && knownIds.has(e.target.id))
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0];
        if (!top) return;
        const match = items.find((item) => item.elementId === top.target.id);
        if (match) setSpyId(match.id);
      },
      { root: null, rootMargin: margin, threshold: [0, 0.1, 0.25, 0.5] },
    );

    for (const item of items) {
      const el = document.getElementById(item.elementId);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [items]);

  const onSelect = (id: string) => {
    onNavigate(id);
    close();
  };

  if (items.length === 0) return null;

  return (
    <div ref={rootRef} className="executive-360-section-nav">
      <button
        ref={triggerRef}
        type="button"
        className={cn(
          "executive-360-section-nav__trigger",
          open && "is-open",
        )}
        aria-label={t("sectionNavTriggerAria")}
        aria-expanded={open}
        aria-controls={open ? titleId : undefined}
        title={t("sectionNavTriggerAria")}
        onClick={() => setOpen((prev) => !prev)}
      >
        <img
          src={FILTER_LIST_ICON}
          alt=""
          width={24}
          height={24}
          className="executive-360-section-nav__icon"
          aria-hidden
          draggable={false}
        />
      </button>

      {flyoutMounted ? (
        <nav
          id={titleId}
          className={cn(
            "executive-360-section-nav__flyout",
            flyoutVisible && "is-open",
          )}
          aria-label={t("sectionNavAria")}
          aria-hidden={!flyoutVisible}
          onTransitionEnd={handleFlyoutTransitionEnd}
        >
          <p className="executive-360-section-nav__title">{t("sectionNavTitle")}</p>
          <ul className="executive-360-section-nav__list">
            {items.map((item, index) => (
              <li
                key={item.id}
                style={
                  flyoutVisible
                    ? ({
                        "--section-nav-item-delay": `${0.032 + index * 0.04}s`,
                      } as CSSProperties)
                    : undefined
                }
              >
                <button
                  type="button"
                  className={cn(
                    "executive-360-section-nav__item",
                    highlightedId === item.id && "is-active",
                  )}
                  aria-current={highlightedId === item.id ? "true" : undefined}
                  onClick={() => onSelect(item.id)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}