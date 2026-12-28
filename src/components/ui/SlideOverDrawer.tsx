"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";
import { ExecutiveOverflowScroller } from "@/components/dashboard-360/detail/ExecutiveOverflowScroller";
import { Button } from "./Button";

export function SlideOverDrawer({
  open,
  onClose,
  title,
  children,
  side = "end",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  side?: "start" | "end";
}) {
  const t = useTranslations("tabs");

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-[1300] bg-black/40"
        role="presentation"
        onClick={onClose}
      />
      <aside
        className={cn(
          "fixed top-0 z-[1301] flex h-full w-full max-w-md flex-col border-[var(--ssa-border)] bg-[var(--ssa-panel)] shadow-xl",
          side === "end" ? "end-0 border-s" : "start-0 border-e",
        )}
        role="dialog"
        aria-modal
        aria-label={title}
      >
        <div className="flex items-center justify-between border-b border-[var(--ssa-border)] px-4 py-3">
          <h2 className="text-sm font-semibold text-[var(--ssa-earth)]">
            {title}
          </h2>
          <Button variant="ghost" onClick={onClose} aria-label="Close">
            ×
          </Button>
        </div>
        <ExecutiveOverflowScroller
          nativeScrollbar
          axes="y"
          className="min-h-0 flex-1"
          viewportClassName="p-4"
          backLabel={t("scrollTabsBack")}
          forwardLabel={t("scrollTabsForward")}
          upLabel={t("scrollContentUp")}
          downLabel={t("scrollContentDown")}
        >
          {children}
        </ExecutiveOverflowScroller>
      </aside>
    </>
  );
}