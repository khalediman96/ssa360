"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type LiquidToggleOption<T extends string> = {
  id: T;
  label: ReactNode;
  /** Spoken label for icon-only toggles */
  ariaLabel?: string;
};

export function LiquidToggleGroup<T extends string>({
  value,
  onChange,
  options,
  orientation = "horizontal",
  ariaLabel,
  className,
  buttonClassName,
}: {
  value: T;
  onChange: (id: T) => void;
  options: LiquidToggleOption<T>[];
  orientation?: "horizontal" | "vertical";
  ariaLabel: string;
  className?: string;
  buttonClassName?: string;
}) {
  const groupRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Map<T, HTMLButtonElement | null>>(new Map());
  const [blob, setBlob] = useState({ width: 0, height: 0, offsetX: 0, offsetY: 0 });

  const syncBlob = () => {
    const group = groupRef.current;
    const active = buttonRefs.current.get(value);
    if (!group || !active) return;
    setBlob({
      width: active.offsetWidth,
      height: active.offsetHeight,
      offsetX: active.offsetLeft,
      offsetY: active.offsetTop,
    });
  };

  useLayoutEffect(() => {
    syncBlob();
    const group = groupRef.current;
    if (!group) return;
    const ro = new ResizeObserver(() => syncBlob());
    ro.observe(group);
    for (const btn of buttonRefs.current.values()) {
      if (btn) ro.observe(btn);
    }
    return () => ro.disconnect();
  }, [value, options, orientation]);

  const vertical = orientation === "vertical";

  return (
    <div
      ref={groupRef}
      className={cn(
        "ssa-search-toggle ssa-search-toggle--liquid",
        vertical && "ssa-search-toggle--vertical",
        className,
      )}
      role="group"
      aria-label={ariaLabel}
    >
      <span
        className="ssa-search-toggle__blob"
        aria-hidden
        style={{
          width: blob.width ? `${blob.width}px` : undefined,
          height: blob.height ? `${blob.height}px` : undefined,
          transform: vertical
            ? `translate3d(0, ${blob.offsetY}px, 0)`
            : `translate3d(${blob.offsetX}px, 0, 0)`,
        }}
      />
      {options.map((opt) => (
        <button
          key={opt.id}
          ref={(el) => {
            buttonRefs.current.set(opt.id, el);
          }}
          type="button"
          className={cn(
            "ssa-search-toggle__btn",
            value === opt.id && "is-active",
            buttonClassName,
          )}
          aria-pressed={value === opt.id}
          aria-label={opt.ariaLabel}
          title={opt.ariaLabel}
          onClick={() => onChange(opt.id)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}