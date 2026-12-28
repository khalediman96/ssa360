"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

const SCROLL_THRESHOLD_PX = 320;

export function CreateReportScrollToTop() {
  const t = useTranslations("report");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > SCROLL_THRESHOLD_PX);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({
      top: 0,
      behavior:
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
    });
  }, []);

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={t("scrollToTopAria")}
      title={t("scrollToTop")}
      className={cn(
        "scroll-to-top-fab create-report-scroll-to-top",
        visible && "scroll-to-top-fab--visible",
      )}
    >
      <ChevronUp className="size-5 shrink-0" strokeWidth={2.25} aria-hidden />
    </button>
  );
}