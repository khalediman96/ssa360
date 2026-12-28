"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import {
  buildMonthGrid,
  buildMonthRail,
  formatTimelineDate,
  getWeekStartsOn,
  isDayInRange,
  isSameCalendarDay,
  parseTimelineDate,
  startOfDay,
} from "@/lib/utils/timeline-date";
import "@/styles/ssa-date-range-picker.css";

const RAIL_START_YEAR = 2020;
const RAIL_END_YEAR = 2032;

type SsaDateRangePickerProps = {
  fromDate: string;
  toDate: string;
  onApply: (range: { from: string; to: string }) => void;
  onClear: () => void;
  className?: string;
  ariaLabel?: string;
};

export function SsaDateRangePicker({
  fromDate,
  toDate,
  onApply,
  onClear,
  className,
  ariaLabel,
}: SsaDateRangePickerProps) {
  const locale = useLocale();
  const t = useTranslations("detail.timeline.dateRange");
  const dialogId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [anchorMode, setAnchorMode] = useState<"portal" | "inline">("portal");
  const [popoverStyle, setPopoverStyle] = useState<CSSProperties>({});

  const today = useMemo(() => startOfDay(new Date()), []);
  const weekStartsOn = getWeekStartsOn(locale);

  const monthFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, { month: "short", year: "numeric" }),
    [locale],
  );
  const monthTitleFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
    [locale],
  );
  const dowLabels = useMemo(() => {
    const ref = new Date(2026, 0, 1);
    while (ref.getDay() !== weekStartsOn) {
      ref.setDate(ref.getDate() + 1);
    }
    const labels: string[] = [];
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() + i);
      labels.push(
        new Intl.DateTimeFormat(locale, { weekday: "short" }).format(d),
      );
    }
    return labels;
  }, [locale, weekStartsOn]);

  const monthRail = useMemo(
    () => buildMonthRail(RAIL_START_YEAR, RAIL_END_YEAR),
    [],
  );

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [draftStart, setDraftStart] = useState<Date | null>(null);
  const [draftEnd, setDraftEnd] = useState<Date | null>(null);

  const syncDraftFromProps = useCallback(() => {
    const from = fromDate.trim() ? parseTimelineDate(fromDate) : null;
    const to = toDate.trim() ? parseTimelineDate(toDate) : null;
    setDraftStart(from ? startOfDay(from) : null);
    setDraftEnd(to ? startOfDay(to) : null);
    const anchor = from ?? to ?? today;
    setViewYear(anchor.getFullYear());
    setViewMonth(anchor.getMonth());
  }, [fromDate, toDate, today]);

  const openPopover = useCallback(() => {
    syncDraftFromProps();
    const inSidesheet = Boolean(
      rootRef.current?.closest(".ssa-sidesheet"),
    );
    setAnchorMode(inSidesheet ? "inline" : "portal");
    setOpen(true);
  }, [syncDraftFromProps]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function onPointerDown(e: MouseEvent) {
      const target = e.target as Node;
      if (rootRef.current?.contains(target)) return;
      if (popoverRef.current?.contains(target)) return;
      setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  const isRtl = useMemo(() => {
    if (typeof document === "undefined") return locale === "ar";
    const dir =
      document.documentElement.getAttribute("dir") ??
      document.body?.getAttribute("dir");
    if (dir === "rtl" || dir === "ltr") return dir === "rtl";
    return locale === "ar";
  }, [locale]);

  useLayoutEffect(() => {
    if (!open || anchorMode !== "portal") {
      if (anchorMode === "inline") setPopoverStyle({});
      return;
    }
    const trigger = triggerRef.current;
    if (!trigger) return;

    const place = () => {
      const rect = trigger.getBoundingClientRect();
      const margin = 8;
      const viewportW = window.innerWidth;
      const viewportH = window.innerHeight;
      const width = Math.min(328, Math.max(280, viewportW - 16));

      let left = rect.left;
      if (left + width > viewportW - margin) {
        left = viewportW - width - margin;
      }
      if (left < margin) left = margin;

      const sidesheet = trigger.closest(".ssa-sidesheet");
      if (sidesheet) {
        const panel = sidesheet.getBoundingClientRect();
        if (left + width > panel.right - margin) {
          left = panel.right - width - margin;
        }
        if (left < panel.left + margin) {
          left = panel.left + margin;
        }
      }

      const popoverEl = popoverRef.current;
      const popoverHeight =
        popoverEl?.offsetHeight && popoverEl.offsetHeight > 0
          ? popoverEl.offsetHeight
          : 320;

      let top = rect.bottom + 6;
      if (top + popoverHeight > viewportH - margin) {
        top = Math.max(margin, rect.top - popoverHeight - 6);
      }

      setPopoverStyle({
        position: "fixed",
        top: `${top}px`,
        left: `${left}px`,
        width: `${width}px`,
        maxWidth: `${width}px`,
      });
    };

    place();
    const raf = requestAnimationFrame(place);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, anchorMode, viewYear, viewMonth]);

  const grid = useMemo(
    () => buildMonthGrid(viewYear, viewMonth, weekStartsOn),
    [viewYear, viewMonth, weekStartsOn],
  );

  const triggerLabel = useMemo(() => {
    const from = fromDate.trim();
    const to = toDate.trim();
    if (from && to) return `${from} – ${to}`;
    if (from) return `${from} – …`;
    if (to) return `… – ${to}`;
    return t("selectRange");
  }, [fromDate, toDate, t]);

  const rangeSummary = useMemo(() => {
    if (draftStart && draftEnd) {
      return t("selectedRange", {
        from: formatTimelineDate(draftStart),
        to: formatTimelineDate(draftEnd),
      });
    }
    if (draftStart) {
      return t("selectedPartial", {
        from: formatTimelineDate(draftStart),
      });
    }
    return t("selectedNone");
  }, [draftStart, draftEnd, t]);

  function selectViewMonth(year: number, month: number) {
    setViewYear(year);
    setViewMonth(month);
  }

  function shiftMonth(delta: number) {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  }

  function handleDayClick(day: Date) {
    const picked = startOfDay(day);
    if (!draftStart || (draftStart && draftEnd)) {
      setDraftStart(picked);
      setDraftEnd(null);
      return;
    }
    if (isSameCalendarDay(picked, draftStart)) {
      setDraftEnd(picked);
      return;
    }
    setDraftEnd(picked);
  }

  function handleApply() {
    if (!draftStart || !draftEnd) return;
    let start = draftStart;
    let end = draftEnd;
    if (start.getTime() > end.getTime()) {
      const tmp = start;
      start = end;
      end = tmp;
    }
    onApply({
      from: formatTimelineDate(start),
      to: formatTimelineDate(end),
    });
    setOpen(false);
  }

  function handleClear() {
    setDraftStart(null);
    setDraftEnd(null);
    onClear();
    setOpen(false);
  }

  const canApply = Boolean(draftStart && draftEnd);

  const popover = open ? (
    <div
      ref={popoverRef}
      id={dialogId}
      role="dialog"
      aria-modal="false"
      aria-label={t("dialogAria")}
      className={cn(
        "ssa-date-range__popover",
        anchorMode === "portal"
          ? "ssa-date-range__popover--portal"
          : "ssa-date-range__popover--inline",
      )}
      style={anchorMode === "portal" ? popoverStyle : undefined}
      dir={isRtl ? "rtl" : "ltr"}
    >
      <div className="ssa-date-range__body">
        <div
          className="ssa-date-range__months"
          role="listbox"
          aria-label={t("monthsAria")}
        >
          {monthRail.map(({ year, month }) => {
            const active = year === viewYear && month === viewMonth;
            const label = monthFormatter.format(new Date(year, month, 1));
            return (
              <button
                key={`${year}-${month}`}
                type="button"
                role="option"
                aria-selected={active}
                className={cn(
                  "ssa-date-range__month-item",
                  active && "is-active",
                )}
                onClick={() => selectViewMonth(year, month)}
              >
                {label}
              </button>
            );
          })}
        </div>
        <div className="ssa-date-range__calendar">
          <div className="ssa-date-range__nav">
            <button
              type="button"
              className="ssa-date-range__nav-btn"
              aria-label={t("prevMonth")}
              onClick={() => shiftMonth(-1)}
            >
              <ChevronLeft size={16} strokeWidth={2} />
            </button>
            <span className="ssa-date-range__nav-title">
              {monthTitleFormatter.format(new Date(viewYear, viewMonth, 1))}
            </span>
            <button
              type="button"
              className="ssa-date-range__nav-btn"
              aria-label={t("nextMonth")}
              onClick={() => shiftMonth(1)}
            >
              <ChevronRight size={16} strokeWidth={2} />
            </button>
          </div>
          <div className="ssa-date-range__dow-row">
            {dowLabels.map((label) => (
              <span key={label} className="ssa-date-range__dow">
                {label}
              </span>
            ))}
          </div>
          <div className="ssa-date-range__grid">
            {grid.map(({ date, inMonth }) => {
              const isEndpoint =
                (draftStart && isSameCalendarDay(date, draftStart)) ||
                (draftEnd && isSameCalendarDay(date, draftEnd));
              const inRange =
                draftStart &&
                draftEnd &&
                isDayInRange(date, draftStart, draftEnd) &&
                !isEndpoint;
              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  className={cn(
                    "ssa-date-range__day",
                    !inMonth && "is-muted",
                    inRange && "is-in-range",
                    isEndpoint && "is-endpoint",
                  )}
                  onClick={() => handleDayClick(date)}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="ssa-date-range__footer">
        <p className="ssa-date-range__range-summary">{rangeSummary}</p>
        <div className="ssa-date-range__actions">
          <button
            type="button"
            className="ssa-date-range__action ssa-date-range__action--clear"
            onClick={handleClear}
          >
            {t("clear")}
          </button>
          <button
            type="button"
            className="ssa-date-range__action ssa-date-range__action--apply"
            disabled={!canApply}
            onClick={handleApply}
          >
            {t("apply")}
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div
      ref={rootRef}
      className={cn("ssa-date-range", open && "is-open", className)}
    >
      <button
        ref={triggerRef}
        type="button"
        className={cn("ssa-date-range__trigger", open && "is-open")}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        aria-label={ariaLabel ?? t("triggerAria")}
        onClick={() => (open ? setOpen(false) : openPopover())}
      >
        <span
          className={cn(
            "ssa-date-range__label",
            !fromDate && !toDate && "ssa-date-range__label--placeholder",
          )}
        >
          {triggerLabel}
        </span>
        <Calendar
          className="ssa-date-range__icon"
          size={18}
          strokeWidth={2}
          aria-hidden
        />
      </button>
      {popover && anchorMode === "inline" ? popover : null}
      {typeof document !== "undefined" && popover && anchorMode === "portal"
        ? createPortal(popover, document.body)
        : null}
    </div>
  );
}