"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";
import {
  executiveScrollBehavior,
  executiveScrollOffsetPx,
  getExecutiveOrbitScrollTarget,
  scrollElementIntoExecutiveView,
} from "@/lib/scroll/executive-scroll-into-view";

const FALLBACK_SCROLL_THRESHOLD_PX = 320;
const ORBIT_PAST_BUFFER_PX = 48;

export function ScrollToTopButton({ className }: { className?: string }) {
  const t = useTranslations("dashboard");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const orbitStage =
        getExecutiveOrbitScrollTarget() ??
        document.getElementById("executive-standard-modules");
      if (orbitStage) {
        const pastOrbit =
          orbitStage.getBoundingClientRect().bottom <
          executiveScrollOffsetPx() + ORBIT_PAST_BUFFER_PX;
        setVisible(pastOrbit);
        return;
      }
      setVisible(window.scrollY > FALLBACK_SCROLL_THRESHOLD_PX);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const scrollToTop = useCallback(() => {
    const behavior = executiveScrollBehavior();
    const orbitStage =
      getExecutiveOrbitScrollTarget() ??
      document.getElementById("executive-standard-modules");
    if (orbitStage) {
      scrollElementIntoExecutiveView(orbitStage, behavior);
      return;
    }
    window.scrollTo({ top: 0, behavior });
  }, []);

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={t("scrollToTopAria")}
      title={t("scrollToTop")}
      className={cn(
        "scroll-to-top-fab",
        visible && "scroll-to-top-fab--visible",
        className,
      )}
    >
      <ChevronUp className="size-5 shrink-0" strokeWidth={2.25} aria-hidden />
    </button>
  );
}